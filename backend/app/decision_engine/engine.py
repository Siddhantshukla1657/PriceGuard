"""
PriceGuard — Buy / Wait / Hedge Decision Engine
Converts quantile forecast + inventory position + working capital cost → recommendation.

Decision Logic:
  BUY:   p50 trend upward AND confidence band moderate → buy now before price rises
  WAIT:  p50 flat/downward AND calm regime AND adequate inventory → wait for lower prices
  HEDGE: shock regime OR very wide confidence band OR significant upside with low inventory
"""
from typing import Dict, Tuple


def compute_decision(
    p10: float,
    p50: float,
    p90: float,
    current_price: float,
    regime: str,
    inventory_days: float = 45.0,
    wacc_pct: float = 10.0,
    target_stock_days: float = 60.0,
) -> Tuple[str, float, str]:
    """
    Returns: (action: str, confidence: float 0-1, one_line_reason: str)

    Parameters:
        p10/p50/p90: forecast quantiles (next 3 months avg or t+1)
        current_price: latest observed price
        regime: "calm" or "shock"
        inventory_days: current days of stock on hand
        wacc_pct: annual working capital cost %
        target_stock_days: target safety stock level in days
    """

    # Key signals
    trend_pct = (p50 - current_price) / current_price  # +ve = expected price increase
    band_width_pct = (p90 - p10) / p50  # uncertainty width relative to forecast
    inventory_buffer = inventory_days / target_stock_days  # ratio: <1 = below target
    monthly_wacc = wacc_pct / 100.0 / 12.0  # monthly cost of holding inventory

    # ── HEDGE conditions ──
    # Shock regime with upward or uncertain trend → partial forward buy to reduce risk
    if regime == "shock":
        if trend_pct > 0.03 or band_width_pct > 0.25:
            confidence = _compute_confidence(trend_pct, band_width_pct, regime, inventory_buffer)
            reason = (
                f"Market is in an elevated-risk regime with {abs(trend_pct * 100):.1f}% expected "
                f"price movement and high uncertainty (±{band_width_pct * 50:.0f}% band). "
                "Recommend securing near-term demand partially at current prices."
            )
            return "HEDGE", min(confidence, 0.85), reason

    # ── BUY conditions ──
    # Strong upward trend AND not holding excess inventory AND cost of waiting > holding cost
    if trend_pct > 0.04 and band_width_pct < 0.30:
        holding_value = (inventory_buffer - 1.0) * monthly_wacc * current_price * 30  # rough cost
        # If price going up more than holding cost savings → buy now
        expected_saving = trend_pct * current_price
        if expected_saving > 0 or inventory_buffer < 1.0:
            confidence = _compute_confidence(trend_pct, band_width_pct, regime, inventory_buffer)
            reason = (
                f"Prices are forecast to rise {trend_pct * 100:.1f}% (p50). "
                + ("Inventory below target — " if inventory_buffer < 1.0 else "")
                + f"Buying now locks in savings vs expected future cost."
            )
            return "BUY", confidence, reason

    # Moderate upward trend + low inventory → BUY
    if trend_pct > 0.02 and inventory_buffer < 0.75:
        confidence = _compute_confidence(trend_pct, band_width_pct, regime, inventory_buffer)
        reason = (
            f"Inventory at {inventory_days:.0f} days (below {target_stock_days:.0f}d target) "
            f"with prices expected to rise ~{trend_pct * 100:.1f}%. Recommend restocking now."
        )
        return "BUY", confidence * 0.9, reason

    # ── WAIT conditions ──
    # Flat or downward trend → hold off, let price fall further
    if trend_pct <= 0.02:
        confidence = _compute_confidence(abs(trend_pct), band_width_pct, regime, inventory_buffer, invert=True)
        direction = "fall" if trend_pct < 0 else "remain stable"
        reason = (
            f"Prices are forecast to {direction} (p50 trend: {trend_pct * 100:+.1f}%). "
            f"Current inventory of {inventory_days:.0f} days is adequate. "
            "Wait for a more favorable entry point."
        )
        return "WAIT", confidence, reason

    # High uncertainty → HEDGE if calm, WAIT if inventory adequate
    if band_width_pct > 0.25 and inventory_buffer >= 1.0:
        reason = (
            f"High forecast uncertainty (±{band_width_pct * 50:.0f}% price range). "
            "Inventory levels are adequate — watch and wait for signal to clarify."
        )
        return "WAIT", 0.55, reason

    if band_width_pct > 0.25 and inventory_buffer < 1.0:
        reason = (
            f"High forecast uncertainty with low inventory ({inventory_days:.0f} days). "
            "Recommend partial forward buy to reduce exposure."
        )
        return "HEDGE", 0.60, reason

    # Default: WAIT
    reason = (
        f"Mixed signals: {trend_pct * 100:+.1f}% trend with current inventory at {inventory_days:.0f} days. "
        "No strong directional conviction — maintain current position."
    )
    return "WAIT", 0.55, reason


def _compute_confidence(
    trend_magnitude: float,
    band_width_pct: float,
    regime: str,
    inventory_buffer: float,
    invert: bool = False,
) -> float:
    """Heuristic confidence score 0.0–1.0 based on signal strength."""
    base = 0.65

    # Strong trend → higher confidence
    trend_boost = min(trend_magnitude * 4, 0.20)

    # Narrow band → higher confidence
    band_penalty = min(band_width_pct * 0.5, 0.15)

    # Shock regime reduces confidence
    regime_penalty = 0.10 if regime == "shock" else 0.0

    score = base + trend_boost - band_penalty - regime_penalty
    return round(min(max(score, 0.45), 0.95), 2)
