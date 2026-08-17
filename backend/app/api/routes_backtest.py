"""API routes — Backtest"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Material
from ..services import get_backtest

router = APIRouter()


@router.get("/backtest/{material_id}")
def get_backtest_results(material_id: str, db: Session = Depends(get_db)):
    mat = db.query(Material).filter_by(id=material_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail=f"Material '{material_id}' not found")

    results = get_backtest(db, material_id)
    results["material_name"] = mat.display_name
    return results
