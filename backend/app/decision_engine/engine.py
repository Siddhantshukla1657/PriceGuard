"""
PriceGuard — Buy / Wait / Hedge Decision Engine
Converts quantile forecast + inventory position + working capital cost → recommendation.

Decision Logic:
  BUY:   Below safety stock threshold OR (p50 upward trend > carrying costs)
  WAIT:  High inventory buffer OR (p50 flat/downward AND calm regime)
  HEDGE: Shock regime with moderate inventory OR high forecast uncertainty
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
    target_stock_days: float = 45.0,
) -> Tuple[str, float, str]:
    """
    Returns: (action: str, confidence: float 0-1, one_line_reason: str)

    Parameters:
        p10/p50/p90: forecast quantiles (3-month average or t+1)
        current_price: latest observed market price
        regime: "calm" or "shock"
        inventory_days: current days of stock on hand (15-90d)
        wacc_pct: annual working capital cost % (4-20%)
        target_stock_days: standard safety target (default 45d)
    """
    if current_price <= 0:
        current_price = p50 or 1.0

    # ── 1. Financial & Inventory Signals ──
    trend_pct = (p50 - current_price) / current_price  # +ve = price increase
    band_width_pct = (p90 - p10) / (p50 if p50 > 0 else 1.0)  # uncertainty spread
    inventory_ratio = inventory_days / target_stock_days  # <1 = tight, >1 = surplus
    
    # 3-month holding cost rate: WACC * (inventory_days / 365)
    holding_cost_rate = (wacc_pct / 100.0) * (inventory_days / 365.0)
    net_procurement_edge = trend_pct - holding_cost_rate

    # ── 2. Critical Inventory Rule (<22 days) ──
    # Irrespective of regime, running out of stock halts production lines.
    if inventory_days <= 22.0:
        stockout_urgency = (25.0 - inventory_days) / 25.0
        confidence = round(min(0.96, max(0.82, 0.82 + stockout_urgency * 0.14)), 2)
        reason = (
            f"Critical inventory position ({inventory_days:.0f} days on hand vs {target_stock_days:.0f}d target). "
            f"Immediate restocking is recommended to avert line-stoppage risk despite prevailing market volatility."
        )
        return "BUY", confidence, reason

    # ── 3. Excess Inventory & High Carrying Cost Rule (>=75 days OR (>=60 days & high WACC)) ──
    # Carrying large inventory when capital is expensive outweighs price upside.
    if inventory_days >= 75.0 or (inventory_days >= 60.0 and wacc_pct >= 14.0 and trend_pct < 0.05):
        buffer_surplus = (inventory_days - 60.0) / 40.0
        confidence = round(min(0.94, max(0.78, 0.78 + buffer_surplus * 0.12 + (wacc_pct / 100.0))), 2)
        reason = (
            f"High warehouse inventory ({inventory_days:.0f} days) and {wacc_pct:.1f}% cost of capital. "
            f"Carrying cost exceeds price appreciation risk; hold off on purchasing to conserve working capital."
        )
        return "WAIT", confidence, reason

    # ── 4. Shock Regime Protocol (Elevated Volatility) ──
    if regime == "shock":
        # If inventory is moderate (23d-74d) and volatility/uncertainty is high
        if trend_pct > 0.02 or band_width_pct > 0.18:
            shock_factor = min(0.20, band_width_pct * 0.35 + abs(trend_pct) * 1.5)
            confidence = round(min(0.92, max(0.72, 0.72 + shock_factor - (inventory_days / 300.0))), 2)
            reason = (
                f"Elevated-risk (shock) regime with {abs(trend_pct * 100):.1f}% expected price trend "
                f"and ±{band_width_pct * 50:.0f}% uncertainty spread. Recommend securing 30–50% forward coverage "
                f"at current inventory position ({inventory_days:.0f}d)."
            )
            return "HEDGE", confidence, reason

    # ── 5. Standard Upward Momentum (Procurement Edge > Holding Cost) ──
    if net_procurement_edge > 0.015 and inventory_ratio < 1.15:
        confidence = round(min(0.94, max(0.74, 0.74 + net_procurement_edge * 3.5 + (1.0 - inventory_ratio) * 0.10)), 2)
        reason = (
            f"Forecasted price appreciation ({trend_pct * 100:+.1f}%) exceeds holding cost ({holding_cost_rate * 100:.1f}%). "
            f"Restocking now at {inventory_days:.0f} days inventory locks in unit savings vs expected future spot rates."
        )
        return "BUY", confidence, reason

    # ── 6. Downward or Stable Price Drift (WAIT for Better Entry) ──
    if trend_pct <= 0.015:
        softening_margin = abs(trend_pct)
        confidence = round(min(0.92, max(0.70, 0.70 + softening_margin * 3.0 + (inventory_ratio - 1.0) * 0.08 + (wacc_pct / 80.0))), 2)
        direction_str = "soften" if trend_pct < -0.005 else "remain range-bound"
        reason = (
            f"Prices are forecast to {direction_str} (p50 trend: {trend_pct * 100:+.1f}%). "
            f"Current inventory buffer of {inventory_days:.0f} days allows holding off for a more favorable price entry."
        )
        return "WAIT", confidence, reason

    # ── 7. Moderate Upward Trend with Sufficient Buffer ──
    if trend_pct > 0.015 and inventory_ratio >= 1.0:
        confidence = round(min(0.85, max(0.68, 0.68 + (inventory_ratio - 1.0) * 0.10)), 2)
        reason = (
            f"Moderate upward price drift ({trend_pct * 100:+.1f}%), but adequate stock ({inventory_days:.0f}d) "
            f"and {wacc_pct:.1f}% WACC favor conserving cash. Maintain watchful posture."
        )
        return "WAIT", confidence, reason

    # ── 8. Default Baseline ──
    confidence = round(min(0.82, max(0.65, 0.65 + abs(trend_pct) * 2.0)), 2)
    reason = (
        f"Neutral procurement conditions: {trend_pct * 100:+.1f}% expected trajectory with {inventory_days:.0f} days stock on hand. "
        f"Maintain standard replenishment schedule."
    )
    return "WAIT", confidence, reason
