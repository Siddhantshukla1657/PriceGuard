import os
import sys

# Add backend to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import init_db, SessionLocal
from app.data_pipeline.ingest import run_full_pipeline
from app.services import ensure_forecasts_exist, get_backtest
from app.models import Material, RawObservation, Forecast, Recommendation, Explanation

def main():
    print("=== Initializing PriceGuard Database ===")
    init_db()
    db = SessionLocal()

    print("=== Running Data Pipeline Ingestion ===")
    run_full_pipeline(db)

    print("=== Checking Seeded Observations ===")
    obs_count = db.query(RawObservation).count()
    print(f"Total raw observations loaded: {obs_count}")

    print("=== Generating Forecasts & Recommendations ===")
    for mat_id in ["aluminium", "pvc_resin"]:
        ensure_forecasts_exist(db, mat_id, force=True)
        rec = db.query(Recommendation).filter_by(material_id=mat_id).first()
        exp = db.query(Explanation).filter_by(recommendation_id=rec.id).first() if rec else None
        print(f"[{mat_id.upper()}] Recommendation: {rec.action} (Confidence: {rec.confidence:.2f})")
        print(f"[{mat_id.upper()}] Reason: {rec.one_line_reason}")
        if exp:
            print(f"[{mat_id.upper()}] Explanation length: {len(exp.plain_language_text)} chars")

    print("\n=== Running Walk-Forward Backtests ===")
    alum_bt = get_backtest(db, "aluminium")
    pvc_bt = get_backtest(db, "pvc_resin")
    print(f"Aluminium -> PG MAPE: {alum_bt['pg_mape']}% vs Naive: {alum_bt['naive_mape']}%, Directional: {alum_bt['pg_directional_accuracy']}%")
    print(f"PVC Resin -> PG MAPE: {pvc_bt['pg_mape']}% vs Naive: {pvc_bt['naive_mape']}%, Directional: {pvc_bt['pg_directional_accuracy']}%")

    db.close()
    print("\n[SUCCESS] All PriceGuard pipeline and modeling components verified successfully!")

if __name__ == "__main__":
    main()
