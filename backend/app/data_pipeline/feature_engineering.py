"""
PriceGuard — Feature Engineering
Derives:
  1. China Aluminium Capacity-Cap Proximity (% of 45Mt cap)
  2. PVC feedstock-route tracks (carbide vs. ethylene)
  3. Rolling price momentum (1m, 3m, 6m)
  4. Rolling volatility (3m)
  5. Macro feature lag/normalization
"""
import numpy as np
import pandas as pd
from typing import List, Dict


CHINA_CAP_MT = 45.0  # China's self-imposed annual primary aluminium cap


def compute_china_cap_proximity(production_series: pd.Series) -> pd.Series:
    """
    Returns percentage proximity to China's 45Mt cap (0% = far below, 100% = at cap).
    production_series: annual-rate Mt values indexed by date.
    """
    proximity = (production_series / CHINA_CAP_MT * 100).clip(upper=100.0)
    return proximity.rename("china_cap_proximity_pct")


def compute_pvc_route_indices(
    crude_oil: pd.Series,
    usd_index: pd.Series,
) -> Dict[str, pd.Series]:
    """
    Constructs two PVC feedstock-route cost indices:
      - Ethylene route: primarily crude oil-linked (normalized)
      - Carbide route: coal proxy (synthetic — crude * 0.4 as proxy for Chinese coal/power costs)
    Both normalized to 100 at 2021-01 baseline.

    In a production system, dedicated coal and electricity cost indices would replace
    the carbide proxy. Given free-data constraints, this proxy captures the directional
    divergence between the two routes.
    """
    baseline_crude = crude_oil.iloc[0] if len(crude_oil) > 0 else 55.0
    ethylene_index = (crude_oil / baseline_crude * 100).rename("pvc_ethylene_cost_index")

    # Carbide proxy: partially de-correlated from crude (Chinese domestic coal/power)
    carbide_raw = crude_oil * 0.40 + usd_index * 0.60
    baseline_carbide = carbide_raw.iloc[0] if len(carbide_raw) > 0 else 80.0
    carbide_index = (carbide_raw / baseline_carbide * 100).rename("pvc_carbide_cost_index")

    return {
        "pvc_ethylene_cost_index": ethylene_index,
        "pvc_carbide_cost_index": carbide_index,
    }


def compute_momentum(price_series: pd.Series) -> Dict[str, pd.Series]:
    """
    Computes 1m, 3m, and 6m price momentum (log returns).
    """
    log_prices = np.log(price_series)
    return {
        "mom_1m": (log_prices - log_prices.shift(1)).rename("mom_1m"),
        "mom_3m": (log_prices - log_prices.shift(3)).rename("mom_3m"),
        "mom_6m": (log_prices - log_prices.shift(6)).rename("mom_6m"),
    }


def compute_volatility(price_series: pd.Series, window: int = 3) -> pd.Series:
    """
    Rolling annualized volatility of monthly log returns.
    """
    log_ret = np.log(price_series / price_series.shift(1))
    vol = log_ret.rolling(window=window).std() * np.sqrt(12)
    return vol.rename(f"volatility_{window}m")


def build_feature_frame(
    prices: pd.Series,
    crude_oil: pd.Series,
    usd_index: pd.Series,
    china_production: pd.Series = None,
) -> pd.DataFrame:
    """
    Assembles all features into a single aligned DataFrame.
    """
    df = pd.DataFrame({"price": prices})

    # Momentum
    mom = compute_momentum(prices)
    for k, v in mom.items():
        df[k] = v

    # Volatility
    df["volatility_3m"] = compute_volatility(prices, 3)

    # Macro
    df["crude_oil_price"] = crude_oil
    df["usd_index"] = usd_index

    # PVC route indices (applied to both materials for consistent feature sets)
    pvc_routes = compute_pvc_route_indices(crude_oil, usd_index)
    df["pvc_ethylene_cost_index"] = pvc_routes["pvc_ethylene_cost_index"]
    df["pvc_carbide_cost_index"] = pvc_routes["pvc_carbide_cost_index"]

    # China capacity cap proximity (aluminium-specific but included for all)
    if china_production is not None:
        df["china_cap_proximity_pct"] = compute_china_cap_proximity(china_production)
    else:
        df["china_cap_proximity_pct"] = np.nan

    df = df.dropna(how="all")
    return df


def get_feature_names() -> List[str]:
    return [
        "mom_1m",
        "mom_3m",
        "mom_6m",
        "volatility_3m",
        "crude_oil_price",
        "usd_index",
        "pvc_ethylene_cost_index",
        "pvc_carbide_cost_index",
        "china_cap_proximity_pct",
    ]
