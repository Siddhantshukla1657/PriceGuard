"""API routes — Materials"""
import json
from datetime import date
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
import pandas as pd
from ..database import get_db
from ..models import Material, RawObservation, Forecast
from ..services import ensure_forecasts_exist
from ..decision_engine.engine import compute_decision
from ..forecast_engine.regime import get_current_regime

router = APIRouter()


@router.get("/materials", response_model=list)
def get_materials(
    inventory_days: float = Query(45.0, ge=10.0, le=120.0),
    wacc_pct: float = Query(10.0, ge=1.0, le=30.0),
    db: Session = Depends(get_db),
):
    materials = db.query(Material).all()
    result = []
    for mat in materials:
        ensure_forecasts_exist(db, mat.id)

        obs_rows = (
            db.query(RawObservation)
            .filter_by(material_id=mat.id)
            .order_by(RawObservation.observed_date.asc())
            .all()
        )
        latest_obs = obs_rows[-1] if obs_rows else None
        current_price = latest_obs.value if latest_obs else 0.0

        prices_dict = {r.observed_date: r.value for r in obs_rows}
        prices = pd.Series(prices_dict)
        prices.index = pd.to_datetime(prices.index)
        regime, _ = get_current_regime(prices) if len(prices) > 3 else ("calm", 0.0)

        fc_rows = (
            db.query(Forecast)
            .filter_by(material_id=mat.id, is_historical=False)
            .order_by(Forecast.forecast_month.asc())
            .limit(3)
            .all()
        )

        action = "WAIT"
        confidence = 0.75
        reason = ""

        if fc_rows:
            avg_p50 = sum(f.p50 for f in fc_rows) / len(fc_rows)
            avg_p10 = sum(f.p10 for f in fc_rows) / len(fc_rows)
            avg_p90 = sum(f.p90 for f in fc_rows) / len(fc_rows)
            action, confidence, reason = compute_decision(
                avg_p10, avg_p50, avg_p90, current_price, regime,
                inventory_days, wacc_pct, 45.0
            )

        result.append({
            "id": mat.id,
            "name": mat.name,
            "display_name": mat.display_name,
            "unit": mat.unit,
            "category": mat.category,
            "current_price": latest_obs.value if latest_obs else None,
            "current_date": str(latest_obs.observed_date) if latest_obs else None,
            "recommendation": action,
            "recommendation_confidence": confidence,
            "one_line_reason": reason,
            "regime": regime,
        })
    return result
