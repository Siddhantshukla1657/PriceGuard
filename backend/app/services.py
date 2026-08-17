"""
PriceGuard — Core Service Layer
Handles forecast, recommendation, explanation, and backtest generation.
This module is the bridge between the API routes and the modeling layers.
"""
import json
import uuid
from datetime import datetime, date
from typing import Dict, Optional

import pandas as pd
from sqlalchemy.orm import Session

from .models import (
    Material, RawObservation, MacroIndicator, FeatureRecord,
    Forecast, Recommendation, Explanation, BacktestResult, DataSource
)
from .forecast_engine.regime import classify_regimes, get_current_regime
from .forecast_engine.model import run_forecast
from .forecast_engine.backtest import run_walk_forward_backtest
from .decision_engine.engine import compute_decision
from .decision_engine.explainability import generate_explanation
from .config import settings


def _load_prices(db: Session, material_id: str) -> pd.Series:
    rows = db.query(RawObservation).filter_by(material_id=material_id).order_by(RawObservation.observed_date).all()
    data = {r.observed_date: r.value for r in rows}
    s = pd.Series(data)
    s.index = pd.to_datetime(s.index)
    return s


def _load_macro(db: Session, indicator_name: str) -> pd.Series:
    rows = db.query(MacroIndicator).filter_by(indicator_name=indicator_name).order_by(MacroIndicator.observed_date).all()
    data = {r.observed_date: r.value for r in rows}
    s = pd.Series(data)
    s.index = pd.to_datetime(s.index)
    return s


def _load_features(db: Session, material_id: str) -> Dict:
    """Get the latest feature values for explanation."""
    row = (
        db.query(FeatureRecord)
        .filter_by(material_id=material_id)
        .order_by(FeatureRecord.period_date.desc())
        .first()
    )
    if not row:
        return {}
    return {
        "china_cap_proximity_pct": row.china_cap_proximity_pct,
        "mom_1m": row.mom_1m,
        "mom_3m": row.mom_3m,
        "mom_6m": row.mom_6m,
        "volatility_3m": row.volatility_3m,
        "crude_oil_price": row.crude_oil_price,
        "usd_index": row.usd_index,
        "pvc_ethylene_cost_index": row.pvc_ethylene_cost_index,
        "pvc_carbide_cost_index": row.pvc_carbide_cost_index,
    }


def ensure_forecasts_exist(db: Session, material_id: str, force: bool = False):
    """
    Generate and store forecasts + recommendation + explanation if not present,
    or if force=True (e.g. after data refresh).
    """
    if not force:
        existing = db.query(Forecast).filter_by(material_id=material_id, is_historical=False).first()
        if existing:
            return  # Already have forecasts

    prices = _load_prices(db, material_id)
    crude = _load_macro(db, "CRUDE_OIL_BRENT")
    usd = _load_macro(db, "USD_INDEX")
    china_prod = _load_macro(db, "CHINA_ALUM_PRODUCTION") if material_id == "aluminium" else None

    if len(prices) < 12:
        return

    # Align macro series to price index
    crude = crude.reindex(prices.index, method="nearest")
    usd = usd.reindex(prices.index, method="nearest")
    if china_prod is not None:
        china_prod = china_prod.reindex(prices.index, method="nearest")

    regime, _ = get_current_regime(prices)

    result = run_forecast(prices, crude, usd, china_prod, regime)

    # Clear old forecasts
    db.query(Forecast).filter_by(material_id=material_id, is_historical=False).delete()

    forecast_rows = []
    for fc in result["forecasts"]:
        f = Forecast(
            id=str(uuid.uuid4()),
            material_id=material_id,
            forecast_month=fc["date"],
            p10=fc["p10"],
            p50=fc["p50"],
            p90=fc["p90"],
            regime_label=fc["regime_label"],
            generated_at=datetime.utcnow(),
            is_historical=False,
        )
        db.add(f)
        forecast_rows.append(f)
    db.flush()

    # Decision: use the average p50 trend over first 3 months
    if len(forecast_rows) >= 3:
        avg_p50 = sum(f.p50 for f in forecast_rows[:3]) / 3
        avg_p10 = sum(f.p10 for f in forecast_rows[:3]) / 3
        avg_p90 = sum(f.p90 for f in forecast_rows[:3]) / 3
    else:
        avg_p50 = forecast_rows[0].p50
        avg_p10 = forecast_rows[0].p10
        avg_p90 = forecast_rows[0].p90

    current_price = float(prices.iloc[-1])
    action, confidence, reason = compute_decision(
        avg_p10, avg_p50, avg_p90, current_price, regime,
        settings.DEFAULT_INVENTORY_DAYS, settings.DEFAULT_WACC_PCT, settings.DEFAULT_TARGET_STOCK_DAYS,
    )

    # Clear old recommendations
    db.query(Recommendation).filter_by(material_id=material_id).delete()
    db.flush()

    rec_id = str(uuid.uuid4())
    rec = Recommendation(
        id=rec_id,
        forecast_id=forecast_rows[0].id,
        material_id=material_id,
        action=action,
        confidence=confidence,
        one_line_reason=reason[:200],  # Truncate for DB
        inventory_days_used=settings.DEFAULT_INVENTORY_DAYS,
        wacc_pct_used=settings.DEFAULT_WACC_PCT,
        generated_at=datetime.utcnow(),
    )
    db.add(rec)
    db.flush()

    # Explanation
    feat_values = _load_features(db, material_id)
    explanation_data = generate_explanation(
        action, result["feature_importances"], feat_values, regime
    )

    db.query(Explanation).filter_by(recommendation_id=rec_id).delete()
    exp = Explanation(
        id=str(uuid.uuid4()),
        recommendation_id=rec_id,
        top_factors_json=json.dumps(explanation_data["factors"]),
        plain_language_text=explanation_data["plain_language_text"],
        generated_at=datetime.utcnow(),
    )
    db.add(exp)
    db.commit()


def ensure_backtest_exists(db: Session, material_id: str, force: bool = False):
    """
    Run and persist walk-forward backtest results in the database if not present
    or if force=True.
    """
    if not force:
        existing_count = db.query(BacktestResult).filter_by(material_id=material_id).count()
        if existing_count > 0:
            return

    prices = _load_prices(db, material_id)
    crude = _load_macro(db, "CRUDE_OIL_BRENT")
    usd = _load_macro(db, "USD_INDEX")
    china_prod = _load_macro(db, "CHINA_ALUM_PRODUCTION") if material_id == "aluminium" else None

    if len(prices) < 20:
        return

    crude_aligned = crude.reindex(prices.index, method="nearest")
    usd_aligned = usd.reindex(prices.index, method="nearest")
    china_aligned = china_prod.reindex(prices.index, method="nearest") if china_prod is not None else None

    bt_dict = run_walk_forward_backtest(prices, crude_aligned, usd_aligned, china_aligned)

    # Clear previous backtest records
    db.query(BacktestResult).filter_by(material_id=material_id).delete()

    for item in bt_dict.get("series", []):
        # parse period 'YYYY-MM' to date
        parts = item["period"].split("-")
        p_date = date(int(parts[0]), int(parts[1]), 1)
        
        db.add(BacktestResult(
            id=str(uuid.uuid4()),
            material_id=material_id,
            period_date=p_date,
            actual_price=item["actual"],
            pg_p50_forecast=item["pg_forecast"],
            naive_forecast=item["naive_forecast"],
            pg_abs_error=item["pg_abs_error"],
            naive_abs_error=item["naive_abs_error"],
            pg_direction_correct=item["pg_direction_correct"],
            naive_direction_correct=item["naive_direction_correct"],
            regime=item.get("regime", "calm"),
            generated_at=datetime.utcnow(),
        ))
    db.commit()


def get_backtest(db: Session, material_id: str) -> Dict:
    """Retrieve precomputed backtest results in milliseconds from DB."""
    ensure_backtest_exists(db, material_id)

    rows = (
        db.query(BacktestResult)
        .filter_by(material_id=material_id)
        .order_by(BacktestResult.period_date.asc())
        .all()
    )

    if not rows:
        return {
            "pg_mape": 0.0,
            "naive_mape": 0.0,
            "pg_directional_accuracy": 0.0,
            "naive_directional_accuracy": 0.0,
            "backtest_periods": 0,
            "backtest_start": "N/A",
            "backtest_end": "N/A",
            "series": [],
        }

    series_records = []
    pg_errors = []
    naive_errors = []
    pg_dir_correct = 0
    naive_dir_correct = 0
    total_periods = len(rows)

    for r in rows:
        period_str = r.period_date.strftime("%Y-%m")
        series_records.append({
            "period": period_str,
            "actual": round(r.actual_price, 1),
            "pg_forecast": round(r.pg_p50_forecast, 1),
            "naive_forecast": round(r.naive_forecast, 1),
            "pg_abs_error": round(r.pg_abs_error, 1),
            "naive_abs_error": round(r.naive_abs_error, 1),
            "pg_direction_correct": bool(r.pg_direction_correct),
            "naive_direction_correct": bool(r.naive_direction_correct),
            "regime": r.regime or "calm",
        })
        if r.actual_price != 0:
            pg_errors.append(abs(r.pg_abs_error / r.actual_price))
            naive_errors.append(abs(r.naive_abs_error / r.actual_price))
        if r.pg_direction_correct:
            pg_dir_correct += 1
        if r.naive_direction_correct:
            naive_dir_correct += 1

    pg_mape = (sum(pg_errors) / len(pg_errors) * 100) if pg_errors else 0.0
    naive_mape = (sum(naive_errors) / len(naive_errors) * 100) if naive_errors else 0.0
    pg_dir_acc = (pg_dir_correct / total_periods * 100) if total_periods > 0 else 0.0
    naive_dir_acc = (naive_dir_correct / total_periods * 100) if total_periods > 0 else 0.0

    return {
        "pg_mape": round(pg_mape, 2),
        "naive_mape": round(naive_mape, 2),
        "pg_directional_accuracy": round(pg_dir_acc, 1),
        "naive_directional_accuracy": round(naive_dir_acc, 1),
        "backtest_periods": total_periods,
        "backtest_start": series_records[0]["period"] if series_records else "N/A",
        "backtest_end": series_records[-1]["period"] if series_records else "N/A",
        "series": series_records,
    }

