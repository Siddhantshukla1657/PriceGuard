"""API routes — Materials"""
import json
from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Material, RawObservation, Forecast, Recommendation, MaterialOut

router = APIRouter()


@router.get("/materials", response_model=list)
def get_materials(db: Session = Depends(get_db)):
    materials = db.query(Material).all()
    result = []
    for mat in materials:
        latest_obs = (
            db.query(RawObservation)
            .filter_by(material_id=mat.id)
            .order_by(RawObservation.observed_date.desc())
            .first()
        )
        rec = (
            db.query(Recommendation)
            .filter_by(material_id=mat.id)
            .order_by(Recommendation.generated_at.desc())
            .first()
        )
        result.append({
            "id": mat.id,
            "name": mat.name,
            "display_name": mat.display_name,
            "unit": mat.unit,
            "category": mat.category,
            "current_price": latest_obs.value if latest_obs else None,
            "current_date": str(latest_obs.observed_date) if latest_obs else None,
            "recommendation": rec.action if rec else None,
            "recommendation_confidence": rec.confidence if rec else None,
        })
    return result
