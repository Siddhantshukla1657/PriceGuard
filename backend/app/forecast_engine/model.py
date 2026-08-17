"""
PriceGuard — Quantile Forecast Engine
Produces 3–6 month probabilistic price forecasts (p10/p50/p90) per material.

Model choice: LightGBM with quantile regression objective.
Fallback: Scikit-learn GradientBoostingRegressor for quantile regression.
Regime-conditioned: shock regime widens confidence bands by a multiplier.
"""
import warnings
import numpy as np
import pandas as pd
from typing import Dict, List, Tuple
from datetime import date, timedelta
from dateutil.relativedelta import relativedelta

warnings.filterwarnings("ignore", category=UserWarning)

try:
    import lightgbm as lgb
    HAS_LGB = True
except ImportError:
    HAS_LGB = False

from sklearn.ensemble import GradientBoostingRegressor
from ..data_pipeline.feature_engineering import build_feature_frame, get_feature_names


FORECAST_MONTHS = 6
QUANTILES = [0.10, 0.50, 0.90]


def _train_quantile_model(df_train: pd.DataFrame, feat_cols: List[str], target_col: str, quantile: float, regime: str):
    """
    Train a quantile regression model using DataFrame to maintain feature names.
    """
    X = df_train[feat_cols]
    y = df_train[target_col]

    if HAS_LGB:
        alpha = quantile
        if regime == "shock":
            if quantile < 0.5:
                alpha = max(0.02, quantile - 0.05)
            elif quantile > 0.5:
                alpha = min(0.98, quantile + 0.05)

        params = {
            "objective": "quantile",
            "alpha": alpha,
            "n_estimators": 100,
            "learning_rate": 0.04,
            "max_depth": 3,
            "num_leaves": 8,
            "min_child_samples": 4,
            "subsample": 0.85,
            "colsample_bytree": 0.85,
            "verbose": -1,
            "random_state": 42,
        }
        model = lgb.LGBMRegressor(**params)
    else:
        model = GradientBoostingRegressor(
            loss="quantile",
            alpha=quantile,
            n_estimators=100,
            learning_rate=0.04,
            max_depth=3,
            min_samples_leaf=3,
            random_state=42,
        )

    model.fit(X, y)
    return model


def _get_feature_importances(model, feat_cols: List[str]) -> Dict[str, float]:
    """Extract feature importances from model."""
    try:
        if HAS_LGB and hasattr(model, "feature_importances_"):
            importances = model.feature_importances_
            total = importances.sum() or 1
            return {feat_cols[i]: float(importances[i] / total) for i in range(len(feat_cols))}
        elif hasattr(model, "feature_importances_"):
            importances = model.feature_importances_
            total = importances.sum() or 1
            return {feat_cols[i]: float(importances[i] / total) for i in range(len(feat_cols))}
    except Exception:
        pass
    return {f: 1.0 / len(feat_cols) for f in feat_cols}


def run_forecast(
    prices: pd.Series,
    crude_oil: pd.Series,
    usd_index: pd.Series,
    china_production: pd.Series = None,
    regime: str = "calm",
) -> Dict:
    """
    Full forecast pipeline:
    1. Build features
    2. Train quantile models (p10, p50, p90)
    3. Recursively forecast t+1 to t+6
    """
    features_df = build_feature_frame(prices, crude_oil, usd_index, china_production)
    features_df["price"] = prices.reindex(features_df.index)

    feat_cols = [c for c in get_feature_names() if c in features_df.columns]
    
    # Target: next month's price
    features_df["target_next_price"] = features_df["price"].shift(-1)
    df_train = features_df.dropna(subset=feat_cols + ["target_next_price"]).copy()

    if len(df_train) < 10:
        return _simple_fallback_forecast(prices, regime)

    # Train one model per quantile
    models = {}
    for q in QUANTILES:
        models[q] = _train_quantile_model(df_train, feat_cols, "target_next_price", q, regime)

    # Feature importances from p50 model
    importances = _get_feature_importances(models[0.50], feat_cols)

    # Generate forecast for t+1 … t+6
    last_row_df = features_df[feat_cols].iloc[-1:].copy()
    last_date = features_df.index[-1]
    last_price = float(features_df["price"].iloc[-1])

    forecasts = []
    current_df = last_row_df.copy()
    prev_p50 = last_price

    for i in range(1, FORECAST_MONTHS + 1):
        forecast_date = last_date + relativedelta(months=i)
        p10 = float(models[0.10].predict(current_df)[0])
        p50 = float(models[0.50].predict(current_df)[0])
        p90 = float(models[0.90].predict(current_df)[0])

        # Enforce ordering
        p10 = min(p10, p50)
        p90 = max(p90, p50)

        # Shock regime uncertainty multiplier
        if regime == "shock":
            spread = (p90 - p10) * 0.15
            p10 -= spread
            p90 += spread

        forecasts.append({
            "month": forecast_date.strftime("%Y-%m"),
            "date": forecast_date.date() if hasattr(forecast_date, "date") else forecast_date,
            "p10": round(p10, 1),
            "p50": round(p50, 1),
            "p90": round(p90, 1),
            "regime_label": regime,
        })

        # Update momentum feature for next forecast step
        if "mom_1m" in feat_cols and prev_p50 > 0:
            current_df.loc[current_df.index[0], "mom_1m"] = float(np.log(p50 / prev_p50))
        prev_p50 = p50

    return {
        "forecasts": forecasts,
        "feature_importances": importances,
        "model_type": "lightgbm_quantile" if HAS_LGB else "gbr_quantile",
        "training_periods": len(df_train),
        "regime": regime,
    }


def _simple_fallback_forecast(prices: pd.Series, regime: str) -> Dict:
    """Fallback when insufficient data: drift-based forecast with widened uncertainty."""
    last_price = float(prices.iloc[-1])
    last_date = prices.index[-1]

    if len(prices) >= 6:
        trend_pct = float((prices.iloc[-1] / prices.iloc[-6]) ** (1 / 6) - 1)
    else:
        trend_pct = 0.0

    base_spread_pct = 0.15 if regime == "shock" else 0.08

    forecasts = []
    for i in range(1, FORECAST_MONTHS + 1):
        forecast_date = last_date + relativedelta(months=i)
        p50 = last_price * (1 + trend_pct) ** i
        spread = p50 * base_spread_pct * np.sqrt(i)
        forecasts.append({
            "month": forecast_date.strftime("%Y-%m"),
            "date": forecast_date.date() if hasattr(forecast_date, "date") else forecast_date,
            "p10": round(p50 - spread, 1),
            "p50": round(p50, 1),
            "p90": round(p50 + spread, 1),
            "regime_label": regime,
        })

    feature_names = get_feature_names()
    return {
        "forecasts": forecasts,
        "feature_importances": {f: 1.0 / len(feature_names) for f in feature_names},
        "model_type": "drift_fallback",
        "training_periods": len(prices),
        "regime": regime,
    }
