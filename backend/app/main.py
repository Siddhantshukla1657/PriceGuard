"""
PriceGuard — FastAPI Application Entrypoint
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import init_db, SessionLocal
from .data_pipeline.ingest import run_full_pipeline
from .services import ensure_forecasts_exist, ensure_backtest_exists
from .api import routes_materials, routes_forecast, routes_recommendation, routes_explain, routes_backtest, routes_sources, routes_simulation, routes_data

app = FastAPI(
    title="PriceGuard API",
    description="AI-powered raw material buying advisor for ACG Films & Foils",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(routes_materials.router, prefix="/api")
app.include_router(routes_forecast.router, prefix="/api")
app.include_router(routes_recommendation.router, prefix="/api")
app.include_router(routes_explain.router, prefix="/api")
app.include_router(routes_backtest.router, prefix="/api")
app.include_router(routes_sources.router, prefix="/api")
app.include_router(routes_simulation.router, prefix="/api")
app.include_router(routes_data.router, prefix="/api")


@app.on_event("startup")
def startup_event():
    """Initialize database and seed data on first launch."""
    init_db()
    db = SessionLocal()
    try:
        from .models import Material
        count = db.query(Material).count()
        if count == 0:
            run_full_pipeline(db)
        # Always ensure forecasts and backtests are current and warmed up in DB
        for mat_id in ["aluminium", "pvc_resin"]:
            ensure_forecasts_exist(db, mat_id)
            ensure_backtest_exists(db, mat_id)
    finally:
        db.close()


@app.get("/")
def root():
    return {"app": "PriceGuard", "version": "1.0.0", "status": "running"}


@app.get("/health")
def health():
    return {"status": "healthy"}
