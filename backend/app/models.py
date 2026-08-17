"""
PriceGuard Backend — ORM Models & Pydantic Schemas
"""
from datetime import date, datetime
from typing import Optional, List
from sqlalchemy import Column, String, Float, Date, DateTime, Text, Integer, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from pydantic import BaseModel
from .database import Base
import uuid


# ────────────────────────────────────────────────
# SQLAlchemy ORM Models
# ────────────────────────────────────────────────

class Material(Base):
    __tablename__ = "materials"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)          # e.g. "aluminium", "pvc_resin"
    display_name = Column(String, nullable=False)  # e.g. "Aluminium", "PVC Resin"
    unit = Column(String, nullable=False)          # e.g. "USD/t"
    category = Column(String, nullable=False)      # e.g. "metal", "polymer"

    observations = relationship("RawObservation", back_populates="material")
    forecasts = relationship("Forecast", back_populates="material")


class RawObservation(Base):
    __tablename__ = "raw_observations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id = Column(String, ForeignKey("materials.id"), nullable=False)
    observed_date = Column(Date, nullable=False)
    value = Column(Float, nullable=False)
    unit = Column(String, nullable=False)
    series_name = Column(String, nullable=False)   # e.g. "PALUMUSDM", "DCOILBRENTEU"
    source = Column(String, nullable=False)        # e.g. "FRED", "World Bank"
    source_type = Column(String, nullable=False)   # "primary", "proxy", "macro"
    citation_url = Column(String, nullable=False)

    material = relationship("Material", back_populates="observations")


class MacroIndicator(Base):
    __tablename__ = "macro_indicators"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    indicator_name = Column(String, nullable=False)   # e.g. "USD_INDEX", "CRUDE_OIL_BRENT"
    display_name = Column(String, nullable=False)
    observed_date = Column(Date, nullable=False)
    value = Column(Float, nullable=False)
    unit = Column(String, nullable=False)
    source = Column(String, nullable=False)
    citation_url = Column(String, nullable=False)


class FeatureRecord(Base):
    __tablename__ = "feature_records"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id = Column(String, ForeignKey("materials.id"), nullable=False)
    period_date = Column(Date, nullable=False)
    # China aluminium capacity cap proximity
    china_cap_proximity_pct = Column(Float, nullable=True)
    # PVC route features
    pvc_carbide_cost_index = Column(Float, nullable=True)   # coal-linked
    pvc_ethylene_cost_index = Column(Float, nullable=True)  # crude/ethylene-linked
    # Macro features
    usd_index = Column(Float, nullable=True)
    crude_oil_price = Column(Float, nullable=True)
    # Computed momentum
    mom_1m = Column(Float, nullable=True)   # 1-month price return
    mom_3m = Column(Float, nullable=True)   # 3-month price return
    mom_6m = Column(Float, nullable=True)   # 6-month price return
    volatility_3m = Column(Float, nullable=True)  # rolling 3m std
    regime_label = Column(String, nullable=True)  # "calm" or "shock"


class Forecast(Base):
    __tablename__ = "forecasts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id = Column(String, ForeignKey("materials.id"), nullable=False)
    forecast_month = Column(Date, nullable=False)   # month being forecast
    p10 = Column(Float, nullable=False)
    p50 = Column(Float, nullable=False)
    p90 = Column(Float, nullable=False)
    regime_label = Column(String, nullable=False)   # "calm" or "shock"
    generated_at = Column(DateTime, default=datetime.utcnow)
    is_historical = Column(Boolean, default=False)  # True = backtest observation

    material = relationship("Material", back_populates="forecasts")
    recommendation = relationship("Recommendation", back_populates="forecast", uselist=False)


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    forecast_id = Column(String, ForeignKey("forecasts.id"), nullable=False)
    material_id = Column(String, ForeignKey("materials.id"), nullable=False)
    action = Column(String, nullable=False)          # "BUY", "WAIT", "HEDGE"
    confidence = Column(Float, nullable=False)       # 0.0–1.0
    one_line_reason = Column(Text, nullable=False)
    inventory_days_used = Column(Float, nullable=False)
    wacc_pct_used = Column(Float, nullable=False)
    generated_at = Column(DateTime, default=datetime.utcnow)

    forecast = relationship("Forecast", back_populates="recommendation")
    explanation = relationship("Explanation", back_populates="recommendation", uselist=False)


class Explanation(Base):
    __tablename__ = "explanations"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    recommendation_id = Column(String, ForeignKey("recommendations.id"), nullable=False)
    top_factors_json = Column(Text, nullable=False)    # JSON: [{name, weight, direction, citation_url}]
    plain_language_text = Column(Text, nullable=False)
    generated_at = Column(DateTime, default=datetime.utcnow)

    recommendation = relationship("Recommendation", back_populates="explanation")


class BacktestResult(Base):
    __tablename__ = "backtest_results"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id = Column(String, ForeignKey("materials.id"), nullable=False)
    period_date = Column(Date, nullable=False)
    actual_price = Column(Float, nullable=False)
    pg_p50_forecast = Column(Float, nullable=False)   # PriceGuard prediction
    naive_forecast = Column(Float, nullable=False)    # Naive baseline
    pg_abs_error = Column(Float, nullable=False)
    naive_abs_error = Column(Float, nullable=False)
    pg_direction_correct = Column(Boolean, nullable=False)
    naive_direction_correct = Column(Boolean, nullable=False)
    regime = Column(String, nullable=True, default="calm")
    generated_at = Column(DateTime, default=datetime.utcnow)


class DataSource(Base):
    __tablename__ = "data_sources"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)            # "API", "CSV Download", "Manual"
    description = Column(Text, nullable=False)
    update_frequency = Column(String, nullable=False)
    citation_url = Column(String, nullable=False)
    applies_to = Column(String, nullable=False)      # e.g. "aluminium, macro"
    last_pulled = Column(Date, nullable=True)


# ────────────────────────────────────────────────
# Pydantic Response Schemas
# ────────────────────────────────────────────────

class MaterialOut(BaseModel):
    id: str
    name: str
    display_name: str
    unit: str
    category: str
    current_price: Optional[float] = None
    current_date: Optional[str] = None

    class Config:
        from_attributes = True


class ForecastPoint(BaseModel):
    month: str
    p10: float
    p50: float
    p90: float
    regime_label: str
    is_historical: bool = False

    class Config:
        from_attributes = True


class ForecastOut(BaseModel):
    material_id: str
    material_name: str
    unit: str
    current_price: float
    current_date: str
    regime_label: str
    history: List[ForecastPoint]
    forecast: List[ForecastPoint]


class RecommendationOut(BaseModel):
    id: str
    material_id: str
    material_name: str
    action: str
    confidence: float
    one_line_reason: str
    regime_label: str
    inventory_days_used: float
    wacc_pct_used: float
    p10: float
    p50: float
    p90: float
    generated_at: str

    class Config:
        from_attributes = True


class FactorOut(BaseModel):
    name: str
    display_name: str
    weight: float
    direction: str   # "bullish", "bearish", "neutral"
    plain_text: str
    citation_url: str


class ExplanationOut(BaseModel):
    recommendation_id: str
    action: str
    plain_language_text: str
    factors: List[FactorOut]


class BacktestSummary(BaseModel):
    material_name: str
    pg_mape: float
    naive_mape: float
    pg_directional_accuracy: float
    naive_directional_accuracy: float
    backtest_periods: int
    backtest_start: str
    backtest_end: str
    series: List[dict]


class DataSourceOut(BaseModel):
    id: str
    name: str
    type: str
    description: str
    update_frequency: str
    citation_url: str
    applies_to: str
    last_pulled: Optional[str] = None

    class Config:
        from_attributes = True


class SimulationInput(BaseModel):
    material_id: str
    inventory_days: float = 45.0
    wacc_pct: float = 10.0


class SimulationOut(BaseModel):
    material_id: str
    action: str
    confidence: float
    one_line_reason: str
    inventory_days: float
    wacc_pct: float
