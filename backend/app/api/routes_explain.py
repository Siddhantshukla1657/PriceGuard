"""API routes — Explanations"""
import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Explanation, Recommendation

router = APIRouter()


@router.get("/explain/{recommendation_id}")
def get_explanation(recommendation_id: str, db: Session = Depends(get_db)):
    exp = db.query(Explanation).filter_by(recommendation_id=recommendation_id).first()
    if not exp:
        raise HTTPException(status_code=404, detail="Explanation not found")

    rec = db.query(Recommendation).filter_by(id=recommendation_id).first()

    try:
        factors = json.loads(exp.top_factors_json)
    except Exception:
        factors = []

    return {
        "recommendation_id": recommendation_id,
        "action": rec.action if rec else "UNKNOWN",
        "plain_language_text": exp.plain_language_text,
        "factors": factors,
    }
