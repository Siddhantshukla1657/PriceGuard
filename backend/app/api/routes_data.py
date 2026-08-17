"""API routes — Data Pipeline Refresh"""
from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from ..database import get_db
from ..data_pipeline.ingest import run_full_pipeline
from ..services import ensure_forecasts_exist, ensure_backtest_exists
from ..config import settings

router = APIRouter()


@router.post("/data/refresh")
def refresh_data(
    x_refresh_token: str = Header(None),
    db: Session = Depends(get_db),
):
    if x_refresh_token != settings.REFRESH_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    result = run_full_pipeline(db)

    # Re-generate forecasts and backtests for all materials
    for mat_id in ["aluminium", "pvc_resin"]:
        ensure_forecasts_exist(db, mat_id, force=True)
        ensure_backtest_exists(db, mat_id, force=True)

    return result
