"""API routes — Forecast"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Material, RawObservation, Forecast, FeatureRecord
from ..services import ensure_forecasts_exist
from ..forecast_engine.regime import get_current_regime
import pandas as pd

router = APIRouter()


@router.get("/forecast/{material_id}")
def get_forecast(material_id: str, db: Session = Depends(get_db)):
    mat = db.query(Material).filter_by(id=material_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material '{material_id}' not found")

    ensure_forecasts_exist(db, material_id)

    obs_rows = (
        db.query(RawObservation)
        .filter_by(material_id=material_id)
        .order_by(RawObservation.observed_date.asc())
        .all()
    )
    latest_obs = obs_rows[-1] if obs_rows else None
    current_price = latest_obs.value if latest_obs else 0.0
    current_date = str(latest_obs.observed_date) if latest_obs else "N/A"

    # Compute regime
    prices_dict = {r.observed_date: r.value for r in obs_rows}
    prices = pd.Series(prices_dict)
    prices.index = pd.to_datetime(prices.index)
    regime, _ = get_current_regime(prices) if len(prices) > 3 else ("calm", 0.0)

    # Historical last 24 months for chart context
    history = []
    for r in obs_rows[-24:]:
        history.append({
            "month": r.observed_date.strftime("%Y-%m"),
            "p10": r.value * 0.97,
            "p50": r.value,
            "p90": r.value * 1.03,
            "regime_label": "historical",
            "is_historical": True,
        })

    # Forecasts
    fc_rows = (
        db.query(Forecast)
        .filter_by(material_id=material_id, is_historical=False)
        .order_by(Forecast.forecast_month.asc())
        .all()
    )
    forecast = [
        {
            "month": f.forecast_month.strftime("%Y-%m"),
            "p10": f.p10,
            "p50": f.p50,
            "p90": f.p90,
            "regime_label": f.regime_label,
            "is_historical": False,
        }
        for f in fc_rows
    ]

    return {
        "material_id": material_id,
        "material_name": mat.display_name,
        "unit": mat.unit,
        "current_price": current_price,
        "current_date": current_date,
        "regime_label": regime,
        "history": history,
        "forecast": forecast,
    }
