"""API routes — Live Sensitivity Simulation"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Material, RawObservation, Forecast
from ..services import ensure_forecasts_exist
from ..decision_engine.engine import compute_decision
from ..forecast_engine.regime import get_current_regime
from pydantic import BaseModel
import pandas as pd

router = APIRouter()


class SimulationRequest(BaseModel):
    material_id: str
    inventory_days: float = 45.0
    wacc_pct: float = 10.0
    target_stock_days: float = 45.0


@router.post("/decision/simulate")
def simulate_decision(req: SimulationRequest, db: Session = Depends(get_db)):
    mat = db.query(Material).filter_by(id=req.material_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material '{req.material_id}' not found")

    ensure_forecasts_exist(db, req.material_id)

    obs_rows = (
        db.query(RawObservation)
        .filter_by(material_id=req.material_id)
        .order_by(RawObservation.observed_date.asc())
        .all()
    )
    current_price = obs_rows[-1].value if obs_rows else 0.0

    prices_dict = {r.observed_date: r.value for r in obs_rows}
    prices = pd.Series(prices_dict)
    prices.index = pd.to_datetime(prices.index)
    regime, _ = get_current_regime(prices) if len(prices) > 3 else ("calm", 0.0)

    fc_rows = (
        db.query(Forecast)
        .filter_by(material_id=req.material_id, is_historical=False)
        .order_by(Forecast.forecast_month.asc())
        .limit(3)
        .all()
    )

    if not fc_rows:
        raise HTTPException(status_code=404, detail="No forecasts available")

    avg_p50 = sum(f.p50 for f in fc_rows) / len(fc_rows)
    avg_p10 = sum(f.p10 for f in fc_rows) / len(fc_rows)
    avg_p90 = sum(f.p90 for f in fc_rows) / len(fc_rows)

    action, confidence, reason = compute_decision(
        avg_p10, avg_p50, avg_p90, current_price, regime,
        req.inventory_days, req.wacc_pct, req.target_stock_days,
    )

    return {
        "material_id": req.material_id,
        "action": action,
        "confidence": confidence,
        "one_line_reason": reason,
        "inventory_days": req.inventory_days,
        "wacc_pct": req.wacc_pct,
        "regime": regime,
        "p10": avg_p10,
        "p50": avg_p50,
        "p90": avg_p90,
        "current_price": current_price,
    }
