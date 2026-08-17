"""API routes — Data Sources & Stated Assumptions"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import DataSource
from ..data_pipeline.seed_data import STATED_ASSUMPTIONS

router = APIRouter()


@router.get("/sources")
def get_sources(db: Session = Depends(get_db)):
    sources = db.query(DataSource).all()
    return {
        "data_sources": [
            {
                "id": s.id,
                "name": s.name,
                "type": s.type,
                "description": s.description,
                "update_frequency": s.update_frequency,
                "citation_url": s.citation_url,
                "applies_to": s.applies_to,
                "last_pulled": str(s.last_pulled) if s.last_pulled else None,
            }
            for s in sources
        ],
        "stated_assumptions": STATED_ASSUMPTIONS,
    }
