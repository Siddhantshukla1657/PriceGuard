"""API routes — Explanations"""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Explanation, Recommendation
from ..services import ensure_forecasts_exist

router = APIRouter()


@router.get("/explain/{id_or_material}")
def get_explanation(id_or_material: str, db: Session = Depends(get_db)):
    """
    Retrieve explanation either by recommendation UUID or by material ID (e.g., 'aluminium', 'pvc_resin').
    """
    # 1. Try finding directly by recommendation_id
    exp = db.query(Explanation).filter_by(recommendation_id=id_or_material).first()
    rec = None

    if exp:
        rec = db.query(Recommendation).filter_by(id=id_or_material).first()
    else:
        # If it's a material_id, ensure forecasts/recommendation exist first
        if id_or_material in ["aluminium", "pvc_resin"]:
            ensure_forecasts_exist(db, id_or_material)

        # 2. Find latest recommendation for this material
        rec = (
            db.query(Recommendation)
            .filter_by(material_id=id_or_material)
            .order_by(Recommendation.generated_at.desc())
            .first()
        )
        if rec:
            exp = db.query(Explanation).filter_by(recommendation_id=rec.id).first()

    if not exp:
        raise HTTPException(status_code=404, detail=f"Explanation not found for '{id_or_material}'")

    try:
        factors = json.loads(exp.top_factors_json)
    except Exception:
        factors = []

    return {
        "recommendation_id": rec.id if rec else id_or_material,
        "action": rec.action if rec else "WAIT",
        "plain_language_text": exp.plain_language_text,
        "factors": factors,
    }
