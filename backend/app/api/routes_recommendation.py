"""API routes — Recommendations"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
import pandas as pd
from ..database import get_db
from ..models import Material, Recommendation, Forecast, RawObservation
from ..services import ensure_forecasts_exist
from ..decision_engine.engine import compute_decision
from ..forecast_engine.regime import get_current_regime

router = APIRouter()


@router.get("/recommendation/{material_id}")
def get_recommendation(
    material_id: str,
    inventory_days: float = Query(45.0, ge=10.0, le=120.0),
    wacc_pct: float = Query(10.0, ge=1.0, le=30.0),
    db: Session = Depends(get_db),
):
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
    current_price = obs_rows[-1].value if obs_rows else 0.0

    prices_dict = {r.observed_date: r.value for r in obs_rows}
    prices = pd.Series(prices_dict)
    prices.index = pd.to_datetime(prices.index)
    regime, _ = get_current_regime(prices) if len(prices) > 3 else ("calm", 0.0)

    fc_rows = (
        db.query(Forecast)
        .filter_by(material_id=material_id, is_historical=False)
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
        inventory_days, wacc_pct, 45.0
    )

    first_fc = fc_rows[0]

    return {
        "id": f"rec-{material_id}",
        "material_id": material_id,
        "material_name": mat.display_name,
        "action": action,
        "confidence": confidence,
        "one_line_reason": reason,
        "regime_label": regime,
        "inventory_days_used": inventory_days,
        "wacc_pct_used": wacc_pct,
        "p10": round(avg_p10, 1),
        "p50": round(avg_p50, 1),
        "p90": round(avg_p90, 1),
        "current_price": round(current_price, 1),
        "generated_at": first_fc.generated_at.isoformat() if first_fc.generated_at else None,
    }
