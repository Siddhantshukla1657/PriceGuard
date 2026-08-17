"""
PriceGuard Backend — Configuration
Default assumptions for the decision engine (inventory position, working capital cost).
These are demo defaults that can be overridden via API parameters.
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "PriceGuard"
    APP_VERSION: str = "1.0.0"
    DATABASE_URL: str = "sqlite:///./priceguard.db"

    # Data pipeline
    FRED_API_KEY: str = "demo"  # Set in .env; "demo" still allows some FRED access
    REFRESH_TOKEN: str = "priceguard-refresh-2026"

    # Decision engine defaults
    DEFAULT_INVENTORY_DAYS: float = 45.0       # Days of stock on hand
    DEFAULT_WACC_PCT: float = 10.0             # Working capital cost (annual %)
    DEFAULT_TARGET_STOCK_DAYS: float = 60.0    # Target safety stock days

    # China aluminium capacity cap (self-imposed ceiling, public knowledge)
    CHINA_ALUM_CAP_MT: float = 45.0  # Million tonnes per year

    # Forecast horizon
    FORECAST_MONTHS: int = 6

    # Regime classification thresholds
    SHOCK_VOLATILITY_THRESHOLD: float = 0.06   # Monthly return std above which = shock
    SHOCK_DRAWDOWN_THRESHOLD: float = -0.10    # 3-month drawdown below which = shock

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
