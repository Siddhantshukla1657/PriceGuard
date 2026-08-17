"""API routes — Recommendations"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Material, Recommendation, Forecast
from ..services import ensure_forecasts_exist

router = APIRouter()


@router.get("/recommendation/{material_id}")
def get_recommendation(material_id: str, db: Session = Depends(get_db)):
    mat = db.query(Material).filter_by(id=material_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material '{material_id}' not found")

    ensure_forecasts_exist(db, material_id)

    rec = (
        db.query(Recommendation)
        .filter_by(material_id=material_id)
        .order_by(Recommendation.generated_at.desc())
        .first()
    )
    if not rec:
        raise HTTPException(status_code=404, detail="No recommendation available")

    fc = db.query(Forecast).filter_by(id=rec.forecast_id).first()

    return {
        "id": rec.id,
        "material_id": material_id,
        "material_name": mat.display_name,
        "action": rec.action,
        "confidence": rec.confidence,
        "one_line_reason": rec.one_line_reason,
        "regime_label": fc.regime_label if fc else "calm",
        "inventory_days_used": rec.inventory_days_used,
        "wacc_pct_used": rec.wacc_pct_used,
        "p10": fc.p10 if fc else 0.0,
        "p50": fc.p50 if fc else 0.0,
        "p90": fc.p90 if fc else 0.0,
        "generated_at": rec.generated_at.isoformat() if rec.generated_at else None,
    }
