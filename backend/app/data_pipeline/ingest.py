"""
PriceGuard — Data Ingestion Pipeline
Loads the curated seed data into the SQLite database.
Also serves as the hook for future live API pulls (FRED, FX, etc.)
"""
import uuid
from datetime import datetime, date
from sqlalchemy.orm import Session
from ..models import Material, RawObservation, MacroIndicator, FeatureRecord, DataSource
from .seed_data import (
    ALUMINIUM_PRICES, PVC_PRICES,
    CRUDE_OIL_BRENT, USD_INDEX, CHINA_ALUM_PRODUCTION,
    DATA_SOURCES_CATALOG,
)
from .feature_engineering import build_feature_frame, get_feature_names
import pandas as pd


MATERIALS = [
    {
        "id": "aluminium",
        "name": "aluminium",
        "display_name": "Aluminium",
        "unit": "USD/t",
        "category": "metal",
    },
    {
        "id": "pvc_resin",
        "name": "pvc_resin",
        "display_name": "PVC Resin",
        "unit": "USD/t",
        "category": "polymer",
    },
]


def seed_materials(db: Session):
    for m in MATERIALS:
        existing = db.query(Material).filter_by(id=m["id"]).first()
        if not existing:
            db.add(Material(**m))
    db.commit()


def seed_raw_observations(db: Session):
    # Clear existing to avoid duplication on re-seed
    db.query(RawObservation).delete()

    # Aluminium prices
    mat_id = "aluminium"
    for row in ALUMINIUM_PRICES:
        db.add(RawObservation(
            id=str(uuid.uuid4()),
            material_id=mat_id,
            observed_date=row["date"],
            value=row["value"],
            unit="USD/t",
            series_name="PALUMUSDM",
            source="FRED",
            source_type="primary",
            citation_url="https://fred.stlouisfed.org/series/PALUMUSDM",
        ))

    # PVC prices
    mat_id = "pvc_resin"
    for row in PVC_PRICES:
        db.add(RawObservation(
            id=str(uuid.uuid4()),
            material_id=mat_id,
            observed_date=row["date"],
            value=row["value"],
            unit="USD/t",
            series_name="PVC_REF_ICIS",
            source="ICIS (manually logged)",
            source_type="primary",
            citation_url=row.get("citation", "https://www.icis.com/explore/resources/news/"),
        ))

    db.commit()


def seed_macro_indicators(db: Session):
    db.query(MacroIndicator).delete()

    # Crude oil
    for row in CRUDE_OIL_BRENT:
        db.add(MacroIndicator(
            id=str(uuid.uuid4()),
            indicator_name="CRUDE_OIL_BRENT",
            display_name="Brent Crude Oil",
            observed_date=row["date"],
            value=row["value"],
            unit="USD/barrel",
            source="FRED",
            citation_url="https://fred.stlouisfed.org/series/DCOILBRENTEU",
        ))

    # USD Index
    for row in USD_INDEX:
        db.add(MacroIndicator(
            id=str(uuid.uuid4()),
            indicator_name="USD_INDEX",
            display_name="USD Broad Index",
            observed_date=row["date"],
            value=row["value"],
            unit="Index (2006=100)",
            source="FRED",
            citation_url="https://fred.stlouisfed.org/series/DTWEXBGS",
        ))

    # China Aluminium Production
    for row in CHINA_ALUM_PRODUCTION:
        db.add(MacroIndicator(
            id=str(uuid.uuid4()),
            indicator_name="CHINA_ALUM_PRODUCTION",
            display_name="China Aluminium Production",
            observed_date=row["date"],
            value=row["value"],
            unit="Mt/year (annualized)",
            source="International Aluminium Institute",
            citation_url="https://www.world-aluminium.org/statistics/",
        ))

    db.commit()


def seed_data_sources(db: Session):
    db.query(DataSource).delete()
    for src in DATA_SOURCES_CATALOG:
        db.add(DataSource(
            id=str(uuid.uuid4()),
            last_pulled=date.today(),
            **src,
        ))
    db.commit()


def build_and_store_features(db: Session):
    """Build engineered feature records from raw observations and macro data."""
    from ..models import FeatureRecord

    db.query(FeatureRecord).delete()

    def load_series(indicator_name: str) -> pd.Series:
        rows = db.query(MacroIndicator).filter_by(indicator_name=indicator_name).all()
        data = {r.observed_date: r.value for r in rows}
        s = pd.Series(data).sort_index()
        s.index = pd.to_datetime(s.index)
        return s

    crude = load_series("CRUDE_OIL_BRENT")
    usd = load_series("USD_INDEX")
    china_prod = load_series("CHINA_ALUM_PRODUCTION")

    for mat_id, prices_data in [("aluminium", ALUMINIUM_PRICES), ("pvc_resin", PVC_PRICES)]:
        price_dict = {r["date"]: r["value"] for r in prices_data}
        prices = pd.Series(price_dict).sort_index()
        prices.index = pd.to_datetime(prices.index)

        china = china_prod if mat_id == "aluminium" else None
        features_df = build_feature_frame(prices, crude, usd, china)

        for dt, row in features_df.iterrows():
            period = dt.date() if hasattr(dt, 'date') else dt
            db.add(FeatureRecord(
                id=str(uuid.uuid4()),
                material_id=mat_id,
                period_date=period,
                china_cap_proximity_pct=_safe(row.get("china_cap_proximity_pct")),
                pvc_carbide_cost_index=_safe(row.get("pvc_carbide_cost_index")),
                pvc_ethylene_cost_index=_safe(row.get("pvc_ethylene_cost_index")),
                usd_index=_safe(row.get("usd_index")),
                crude_oil_price=_safe(row.get("crude_oil_price")),
                mom_1m=_safe(row.get("mom_1m")),
                mom_3m=_safe(row.get("mom_3m")),
                mom_6m=_safe(row.get("mom_6m")),
                volatility_3m=_safe(row.get("volatility_3m")),
            ))

    db.commit()


def _safe(val):
    import math
    if val is None:
        return None
    try:
        if math.isnan(float(val)):
            return None
        return float(val)
    except (TypeError, ValueError):
        return None


def run_full_pipeline(db: Session):
    """Run the complete data ingestion pipeline."""
    seed_materials(db)
    seed_raw_observations(db)
    seed_macro_indicators(db)
    seed_data_sources(db)
    build_and_store_features(db)
    return {"status": "success", "message": "Data pipeline completed successfully."}
