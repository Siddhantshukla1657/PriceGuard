"""
PriceGuard — SHAP-Style Explainability
Generates factor attribution and plain-language explanations for recommendations.
Maps feature importances to human-readable statements with citations.
"""
from typing import Dict, List


# Citation URLs for each feature
FEATURE_CITATIONS = {
    "china_cap_proximity_pct": "https://www.world-aluminium.org/statistics/",
    "mom_1m": "https://fred.stlouisfed.org/series/PALUMUSDM",
    "mom_3m": "https://fred.stlouisfed.org/series/PALUMUSDM",
    "mom_6m": "https://fred.stlouisfed.org/series/PALUMUSDM",
    "volatility_3m": "https://fred.stlouisfed.org/series/PALUMUSDM",
    "crude_oil_price": "https://fred.stlouisfed.org/series/DCOILBRENTEU",
    "usd_index": "https://fred.stlouisfed.org/series/DTWEXBGS",
    "pvc_ethylene_cost_index": "https://fred.stlouisfed.org/series/DCOILBRENTEU",
    "pvc_carbide_cost_index": "https://www.icis.com/explore/resources/news/",
}

# Direction labels: for each feature, whether a high value is bullish or bearish
FEATURE_DIRECTION = {
    "china_cap_proximity_pct": "bullish",   # Near cap → less supply → higher price
    "mom_1m": "variable",                   # Depends on sign
    "mom_3m": "variable",
    "mom_6m": "variable",
    "volatility_3m": "bearish",             # High vol → uncertainty → wider band
    "crude_oil_price": "bullish",           # Higher oil → higher PVC/energy costs
    "usd_index": "bearish",                 # Stronger USD → commodity prices down
    "pvc_ethylene_cost_index": "bullish",   # Higher ethylene cost → higher PVC price
    "pvc_carbide_cost_index": "bullish",    # Higher carbide cost → higher PVC price
}

FEATURE_DISPLAY_NAMES = {
    "china_cap_proximity_pct": "China Capacity-Cap Proximity",
    "mom_1m": "1-Month Price Momentum",
    "mom_3m": "3-Month Price Momentum",
    "mom_6m": "6-Month Price Momentum",
    "volatility_3m": "3-Month Volatility",
    "crude_oil_price": "Brent Crude Oil Price",
    "usd_index": "USD Index (Broad)",
    "pvc_ethylene_cost_index": "PVC Ethylene-Route Cost Index",
    "pvc_carbide_cost_index": "PVC Carbide-Route Cost Index",
}

# Plain-language explanation templates (applied per feature)
FACTOR_TEMPLATES = {
    "china_cap_proximity_pct": {
        "bullish": "China's aluminium production is at {val:.0f}% of its self-imposed 45Mt annual capacity ceiling. Operating near this cap historically restricts supply growth, supporting higher prices.",
        "bearish": "China's aluminium output is running well below its 45Mt ceiling at {val:.0f}%, leaving room for production increases that could weigh on prices.",
    },
    "mom_3m": {
        "bullish": "Prices have risen {val:.1f}% over the past 3 months, establishing upward momentum that the model projects to continue near-term.",
        "bearish": "Prices have fallen {val:.1f}% over the past 3 months, creating downward momentum that the model expects to persist.",
        "neutral": "3-month price trend is flat, contributing limited directional signal.",
    },
    "mom_6m": {
        "bullish": "A {val:.1f}% gain over 6 months signals sustained structural demand or supply tightness.",
        "bearish": "A {val:.1f}% decline over 6 months signals demand weakness or supply surplus.",
        "neutral": "6-month trend is flat, with no strong structural directional bias.",
    },
    "crude_oil_price": {
        "bullish": "Brent crude at ${val:.0f}/barrel raises feedstock and energy costs, supporting higher PVC prices and broader industrial commodity levels.",
        "bearish": "Softer crude oil at ${val:.0f}/barrel reduces feedstock costs, creating downward pressure on PVC and related materials.",
    },
    "usd_index": {
        "bullish": "A weaker USD (index: {val:.0f}) typically boosts USD-denominated commodity prices, supporting upward pressure.",
        "bearish": "A stronger USD (index: {val:.0f}) typically creates headwinds for USD-denominated commodity prices, weighing on the outlook.",
    },
    "volatility_3m": {
        "high": "Elevated 3-month price volatility ({val:.1%} annualized) widens the model's uncertainty range and contributes to the Hedge recommendation.",
        "low": "Low recent volatility ({val:.1%} annualized) supports a more confident directional forecast.",
    },
    "pvc_ethylene_cost_index": {
        "bullish": "The ethylene-route cost index is elevated ({val:.0f}), reflecting high crude/naphtha input costs that support PVC floor prices in Western markets.",
        "bearish": "Lower ethylene-route costs ({val:.0f}) reduce the price floor for Western PVC producers.",
    },
    "pvc_carbide_cost_index": {
        "bullish": "China's carbide-route cost index is elevated ({val:.0f}), reflecting tight coal/electricity costs that support Chinese PVC prices.",
        "bearish": "Easing carbide-route costs ({val:.0f}) suggest lower Chinese PVC production costs.",
    },
}


def build_factor_explanation(
    feature_name: str,
    importance: float,
    feature_value: float = None,
    action: str = "WAIT",
) -> Dict:
    """
    Returns a structured factor explanation dict for a given feature.
    """
    display_name = FEATURE_DISPLAY_NAMES.get(feature_name, feature_name.replace("_", " ").title())
    citation_url = FEATURE_CITATIONS.get(feature_name, "https://fred.stlouisfed.org/")
    base_direction = FEATURE_DIRECTION.get(feature_name, "neutral")

    # Determine actual direction based on value
    direction = base_direction
    if base_direction == "variable" and feature_value is not None:
        direction = "bullish" if feature_value > 0 else "bearish"

    # Build plain text from templates
    plain_text = _render_template(feature_name, direction, feature_value, action)

    return {
        "name": feature_name,
        "display_name": display_name,
        "weight": round(importance, 3),
        "direction": direction,
        "plain_text": plain_text,
        "citation_url": citation_url,
    }


def _render_template(feature: str, direction: str, value: float, action: str) -> str:
    templates = FACTOR_TEMPLATES.get(feature)
    if not templates:
        return f"{FEATURE_DISPLAY_NAMES.get(feature, feature)} is contributing to the {action} recommendation."

    try:
        if feature == "volatility_3m":
            key = "high" if value and value > 0.06 else "low"
            return templates.get(key, templates.get("high", "")).format(val=value or 0)
        else:
            tmpl = templates.get(direction, templates.get("bullish", templates.get("bearish", "")))
            return tmpl.format(val=abs(value) if value is not None else 0)
    except (KeyError, ValueError):
        return f"{FEATURE_DISPLAY_NAMES.get(feature, feature)} is a significant driver of this forecast."


def generate_explanation(
    action: str,
    feature_importances: Dict[str, float],
    feature_values: Dict[str, float] = None,
    regime: str = "calm",
    top_n: int = 3,
) -> Dict:
    """
    Generate full explanation with top-N attributed factors and a summary paragraph.
    """
    if feature_values is None:
        feature_values = {}

    # Sort by importance, take top N
    sorted_features = sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)[:top_n]

    factors = []
    for feat_name, importance in sorted_features:
        feat_val = feature_values.get(feat_name)
        factor = build_factor_explanation(feat_name, importance, feat_val, action)
        factors.append(factor)

    # Build summary paragraph
    plain_language = _build_summary(action, factors, regime)

    return {
        "action": action,
        "plain_language_text": plain_language,
        "factors": factors,
    }


def _build_summary(action: str, factors: List[Dict], regime: str) -> str:
    action_descriptions = {
        "BUY": "buy now to secure supply ahead of anticipated price increases",
        "WAIT": "hold off purchasing and wait for a more favorable price entry",
        "HEDGE": "secure near-term demand partially at current prices to reduce exposure to price risk",
    }

    regime_note = ""
    if regime == "shock":
        regime_note = " The market is currently in an elevated-risk (shock) regime, widening the uncertainty range."

    top_factor = factors[0]["plain_text"] if factors else "multiple market factors are contributing to this assessment."

    return (
        f"PriceGuard recommends you {action_descriptions.get(action, action.lower())}. "
        f"{top_factor}{regime_note} "
        f"This recommendation is derived from quantile price forecasts, current market regime classification, "
        f"and your configured inventory and working capital parameters."
    )
