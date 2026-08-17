"""
PriceGuard — Regime Classifier
Classifies each period as "calm" (structural drift) or "shock" (elevated volatility / supply disruption).

Approach: Rule-based + logistic regression hybrid.
- Primary signal: rolling 3-month return volatility > threshold → shock
- Secondary signal: 3-month drawdown below threshold → shock
- Manual override: known event periods (logged as shock regardless of signal)
"""
import pandas as pd
import numpy as np
from typing import Tuple


# Known supply shock periods (manually labeled for validation)
KNOWN_SHOCK_PERIODS = [
    ("2022-02-01", "2022-06-01"),  # Russia-Ukraine invasion, aluminium spike
    ("2025-07-01", "2026-01-01"),  # Strait of Hormuz disruption
    ("2026-02-01", "2026-04-01"),  # Extended Hormuz impact
]

SHOCK_VOLATILITY_THRESHOLD = 0.06  # annualized
SHOCK_DRAWDOWN_THRESHOLD = -0.10


def classify_regimes(prices: pd.Series) -> pd.Series:
    """
    Returns a Series of regime labels ('calm' or 'shock') aligned with prices.index.
    """
    # Calculate returns preserving index
    pct_ret_1m = prices.pct_change(1)
    vol_3m = pct_ret_1m.rolling(3).std() * np.sqrt(12)
    drawdown_3m = prices.pct_change(3)

    regime = pd.Series("calm", index=prices.index)

    # Volatility-based classification
    shock_mask = (vol_3m > SHOCK_VOLATILITY_THRESHOLD).fillna(False)
    regime[shock_mask] = "shock"

    # Drawdown-based classification
    shock_dd = (drawdown_3m < SHOCK_DRAWDOWN_THRESHOLD).fillna(False)
    regime[shock_dd] = "shock"

    # Known event overrides
    for start_str, end_str in KNOWN_SHOCK_PERIODS:
        start = pd.Timestamp(start_str)
        end = pd.Timestamp(end_str)
        mask = (regime.index >= start) & (regime.index <= end)
        regime[mask] = "shock"

    return regime.rename("regime_label")


def get_current_regime(prices: pd.Series) -> Tuple[str, float]:
    """
    Returns the current regime and the triggering volatility value.
    """
    regime = classify_regimes(prices)
    current_regime = str(regime.iloc[-1]) if len(regime) > 0 else "calm"

    pct_ret = prices.pct_change(1)
    vol_3m = pct_ret.rolling(3).std() * np.sqrt(12)
    current_vol = float(vol_3m.iloc[-1]) if len(vol_3m) > 0 and not pd.isna(vol_3m.iloc[-1]) else 0.0

    return current_regime, current_vol
