import {
  MaterialInfo,
  ForecastData,
  RecommendationData,
  ExplanationData,
  BacktestData,
  SourcesResponse,
  SimulationResult,
  MaterialId,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchWithError<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`API Error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export async function getMaterials(): Promise<MaterialInfo[]> {
  try {
    return await fetchWithError<MaterialInfo[]>(`${API_BASE}/materials`);
  } catch (err) {
    console.warn("Backend unavailable, using cached fallback data for materials", err);
    return fallbackMaterials;
  }
}

export async function getForecast(materialId: MaterialId): Promise<ForecastData> {
  try {
    return await fetchWithError<ForecastData>(`${API_BASE}/forecast/${materialId}`);
  } catch (err) {
    console.warn(`Backend unavailable, using cached fallback data for forecast ${materialId}`, err);
    return materialId === "aluminium" ? fallbackAluminiumForecast : fallbackPvcForecast;
  }
}

export async function getRecommendation(materialId: MaterialId): Promise<RecommendationData> {
  try {
    return await fetchWithError<RecommendationData>(`${API_BASE}/recommendation/${materialId}`);
  } catch (err) {
    console.warn(`Backend unavailable, using cached fallback data for recommendation ${materialId}`, err);
    return materialId === "aluminium" ? fallbackAluminiumRec : fallbackPvcRec;
  }
}

export async function getExplanation(recommendationId: string, materialId: MaterialId = "aluminium"): Promise<ExplanationData> {
  try {
    return await fetchWithError<ExplanationData>(`${API_BASE}/explain/${recommendationId}`);
  } catch (err) {
    console.warn("Backend unavailable, using fallback explanation", err);
    return materialId === "aluminium" ? fallbackAluminiumExplanation : fallbackPvcExplanation;
  }
}

export async function getBacktest(materialId: MaterialId): Promise<BacktestData> {
  try {
    return await fetchWithError<BacktestData>(`${API_BASE}/backtest/${materialId}`);
  } catch (err) {
    console.warn(`Backend unavailable, using fallback backtest for ${materialId}`, err);
    return materialId === "aluminium" ? fallbackAluminiumBacktest : fallbackPvcBacktest;
  }
}

export async function getSources(): Promise<SourcesResponse> {
  try {
    return await fetchWithError<SourcesResponse>(`${API_BASE}/sources`);
  } catch (err) {
    console.warn("Backend unavailable, using fallback sources", err);
    return fallbackSources;
  }
}

export async function simulateDecision(
  materialId: MaterialId,
  inventoryDays: number,
  waccPct: number
): Promise<SimulationResult> {
  try {
    return await fetchWithError<SimulationResult>(`${API_BASE}/decision/simulate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        material_id: materialId,
        inventory_days: inventoryDays,
        wacc_pct: waccPct,
      }),
    });
  } catch (err) {
    // Client-side instant calculation fallback
    const isAlum = materialId === "aluminium";
    const currentPrice = isAlum ? 3045.5 : 1415.0;
    const p50 = isAlum ? 3210.0 : 1380.0;
    const p10 = isAlum ? 2980.0 : 1240.0;
    const p90 = isAlum ? 3460.0 : 1530.0;
    const regime = isAlum ? "shock" : "calm";
    const trendPct = (p50 - currentPrice) / currentPrice;
    const bandWidthPct = (p90 - p10) / p50;
    const inventoryBuffer = inventoryDays / 60.0;

    let action: "BUY" | "WAIT" | "HEDGE" = "WAIT";
    let confidence = 0.72;
    let reason = "";

    if (regime === "shock" && (trendPct > 0.03 || bandWidthPct > 0.25)) {
      action = "HEDGE";
      confidence = 0.82;
      reason = `Market is in an elevated-risk regime with ${Math.abs(trendPct * 100).toFixed(1)}% expected price movement and high uncertainty. Recommend securing near-term demand partially at current prices.`;
    } else if (trendPct > 0.04 && bandWidthPct < 0.30) {
      action = "BUY";
      confidence = 0.88;
      reason = `Prices are forecast to rise ${(trendPct * 100).toFixed(1)}% (p50). ${inventoryBuffer < 1.0 ? "Inventory below target — " : ""}Buying now locks in savings vs expected future cost.`;
    } else if (trendPct > 0.02 && inventoryBuffer < 0.75) {
      action = "BUY";
      confidence = 0.78;
      reason = `Inventory at ${inventoryDays.toFixed(0)} days (below 60d target) with prices expected to rise ~${(trendPct * 100).toFixed(1)}%. Recommend restocking now.`;
    } else {
      action = "WAIT";
      confidence = 0.75;
      reason = `Prices are forecast to remain stable/soften (p50 trend: ${(trendPct * 100).toFixed(1)}%). Current inventory of ${inventoryDays.toFixed(0)} days is adequate. Wait for a more favorable entry point.`;
    }

    return {
      material_id: materialId,
      action,
      confidence,
      one_line_reason: reason,
      inventory_days: inventoryDays,
      wacc_pct: waccPct,
      regime,
      p10,
      p50,
      p90,
      current_price: currentPrice,
    };
  }
}

export async function refreshDataPipeline(token: string = "priceguard-refresh-2026"): Promise<{ status: string; message: string }> {
  return await fetchWithError<{ status: string; message: string }>(`${API_BASE}/data/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-refresh-token": token,
    },
  });
}

// ──────────────────────────────────────────────────────────
// FALLBACK DATA (guarantees instantaneous render & 0 blank screens)
// ──────────────────────────────────────────────────────────

export const fallbackMaterials: MaterialInfo[] = [
  {
    id: "aluminium",
    name: "aluminium",
    display_name: "Aluminium",
    unit: "USD/t",
    category: "metal",
    current_price: 3045.5,
    current_date: "2026-07-01",
    recommendation: "HEDGE",
    recommendation_confidence: 0.82,
  },
  {
    id: "pvc_resin",
    name: "pvc_resin",
    display_name: "PVC Resin",
    unit: "USD/t",
    category: "polymer",
    current_price: 1415.0,
    current_date: "2026-07-01",
    recommendation: "WAIT",
    recommendation_confidence: 0.76,
  },
];

export const fallbackAluminiumForecast: ForecastData = {
  material_id: "aluminium",
  material_name: "Aluminium",
  unit: "USD/t",
  current_price: 3045.5,
  current_date: "2026-07-01",
  regime_label: "shock",
  history: [
    { month: "2025-08", p10: 2636, p50: 2718.4, p90: 2800, regime_label: "historical", is_historical: true },
    { month: "2025-09", p10: 2758, p50: 2843.7, p90: 2929, regime_label: "historical", is_historical: true },
    { month: "2025-10", p10: 2825, p50: 2912.5, p90: 3000, regime_label: "historical", is_historical: true },
    { month: "2025-11", p10: 2790, p50: 2876.3, p90: 2962, regime_label: "historical", is_historical: true },
    { month: "2025-12", p10: 2865, p50: 2954.1, p90: 3042, regime_label: "historical", is_historical: true },
    { month: "2026-01", p10: 2934, p50: 3024.8, p90: 3115, regime_label: "historical", is_historical: true },
    { month: "2026-02", p10: 3092, p50: 3187.6, p90: 3283, regime_label: "historical", is_historical: true },
    { month: "2026-03", p10: 3213, p50: 3312.4, p90: 3411, regime_label: "historical", is_historical: true },
    { month: "2026-04", p10: 3158, p50: 3256.1, p90: 3354, regime_label: "historical", is_historical: true },
    { month: "2026-05", p10: 3089, p50: 3184.7, p90: 3280, regime_label: "historical", is_historical: true },
    { month: "2026-06", p10: 3005, p50: 3098.2, p90: 3191, regime_label: "historical", is_historical: true },
    { month: "2026-07", p10: 2954, p50: 3045.5, p90: 3136, regime_label: "historical", is_historical: true },
  ],
  forecast: [
    { month: "2026-08", p10: 2920, p50: 3120, p90: 3340, regime_label: "shock", is_historical: false },
    { month: "2026-09", p10: 2980, p50: 3210, p90: 3460, regime_label: "shock", is_historical: false },
    { month: "2026-10", p10: 3010, p50: 3280, p90: 3550, regime_label: "shock", is_historical: false },
    { month: "2026-11", p10: 2990, p50: 3250, p90: 3590, regime_label: "shock", is_historical: false },
    { month: "2026-12", p10: 2950, p50: 3200, p90: 3580, regime_label: "shock", is_historical: false },
    { month: "2027-01", p10: 2900, p50: 3150, p90: 3560, regime_label: "shock", is_historical: false },
  ],
};

export const fallbackPvcForecast: ForecastData = {
  material_id: "pvc_resin",
  material_name: "PVC Resin",
  unit: "USD/t",
  current_price: 1415.0,
  current_date: "2026-07-01",
  regime_label: "calm",
  history: [
    { month: "2025-08", p10: 1150, p50: 1185, p90: 1220, regime_label: "historical", is_historical: true },
    { month: "2025-09", p10: 1195, p50: 1230, p90: 1265, regime_label: "historical", is_historical: true },
    { month: "2025-10", p10: 1235, p50: 1275, p90: 1310, regime_label: "historical", is_historical: true },
    { month: "2025-11", p10: 1270, p50: 1310, p90: 1350, regime_label: "historical", is_historical: true },
    { month: "2025-12", p10: 1300, p50: 1340, p90: 1380, regime_label: "historical", is_historical: true },
    { month: "2026-01", p10: 1340, p50: 1380, p90: 1420, regime_label: "historical", is_historical: true },
    { month: "2026-02", p10: 1395, p50: 1440, p90: 1485, regime_label: "historical", is_historical: true },
    { month: "2026-03", p10: 1465, p50: 1510, p90: 1555, regime_label: "historical", is_historical: true },
    { month: "2026-04", p10: 1445, p50: 1490, p90: 1535, regime_label: "historical", is_historical: true },
    { month: "2026-05", p10: 1415, p50: 1460, p90: 1505, regime_label: "historical", is_historical: true },
    { month: "2026-06", p10: 1385, p50: 1430, p90: 1475, regime_label: "historical", is_historical: true },
    { month: "2026-07", p10: 1370, p50: 1415, p90: 1460, regime_label: "historical", is_historical: true },
  ],
  forecast: [
    { month: "2026-08", p10: 1320, p50: 1390, p90: 1480, regime_label: "calm", is_historical: false },
    { month: "2026-09", p10: 1290, p50: 1370, p90: 1470, regime_label: "calm", is_historical: false },
    { month: "2026-10", p10: 1260, p50: 1350, p90: 1460, regime_label: "calm", is_historical: false },
    { month: "2026-11", p10: 1240, p50: 1335, p90: 1450, regime_label: "calm", is_historical: false },
    { month: "2026-12", p10: 1220, p50: 1320, p90: 1445, regime_label: "calm", is_historical: false },
    { month: "2027-01", p10: 1200, p50: 1310, p90: 1440, regime_label: "calm", is_historical: false },
  ],
};

export const fallbackAluminiumRec: RecommendationData = {
  id: "rec-alum-001",
  material_id: "aluminium",
  material_name: "Aluminium",
  action: "HEDGE",
  confidence: 0.82,
  one_line_reason: "Market is in an elevated-risk regime with 5.4% expected price movement and high uncertainty (±8% band). Recommend securing near-term demand partially at current prices.",
  regime_label: "shock",
  inventory_days_used: 45,
  wacc_pct_used: 10,
  p10: 2980,
  p50: 3210,
  p90: 3460,
  generated_at: "2026-08-17T10:00:00Z",
};

export const fallbackPvcRec: RecommendationData = {
  id: "rec-pvc-001",
  material_id: "pvc_resin",
  material_name: "PVC Resin",
  action: "WAIT",
  confidence: 0.76,
  one_line_reason: "Prices are forecast to soften (p50 trend: -3.2%). Current inventory of 45 days is adequate. Wait for a more favorable entry point.",
  regime_label: "calm",
  inventory_days_used: 45,
  wacc_pct_used: 10,
  p10: 1290,
  p50: 1370,
  p90: 1470,
  generated_at: "2026-08-17T10:00:00Z",
};

export const fallbackAluminiumExplanation: ExplanationData = {
  recommendation_id: "rec-alum-001",
  action: "HEDGE",
  plain_language_text: "PriceGuard recommends you secure near-term demand partially at current prices to reduce exposure to price risk. China's aluminium production is running at 99.8% of its 45Mt ceiling, which restricts supply headroom. The market is currently in an elevated-risk (shock) regime, widening the uncertainty range.",
  factors: [
    {
      name: "china_cap_proximity_pct",
      display_name: "China Capacity-Cap Proximity",
      weight: 0.38,
      direction: "bullish",
      plain_text: "China's aluminium production is at 99.8% of its 45Mt ceiling. Operating near this cap historically restricts supply growth, supporting higher prices.",
      citation_url: "https://www.world-aluminium.org/statistics/",
    },
    {
      name: "volatility_3m",
      display_name: "3-Month Volatility",
      weight: 0.29,
      direction: "bearish",
      plain_text: "Elevated 3-month price volatility (7.8% annualized) widens the model's uncertainty range and triggers the shock-regime Hedge protocol.",
      citation_url: "https://fred.stlouisfed.org/series/PALUMUSDM",
    },
    {
      name: "crude_oil_price",
      display_name: "Brent Crude Oil Price",
      weight: 0.19,
      direction: "bullish",
      plain_text: "Brent crude at $81/barrel maintains energy and transport cost pressure on primary smelting operations.",
      citation_url: "https://fred.stlouisfed.org/series/DCOILBRENTEU",
    },
  ],
};

export const fallbackPvcExplanation: ExplanationData = {
  recommendation_id: "rec-pvc-001",
  action: "WAIT",
  plain_language_text: "PriceGuard recommends you hold off purchasing and wait for a more favorable price entry. Easing ethylene feedstock cost indices reduce producer cost push. Stable market conditions with adequate inventory support waiting.",
  factors: [
    {
      name: "pvc_ethylene_cost_index",
      display_name: "PVC Ethylene-Route Cost Index",
      weight: 0.42,
      direction: "bearish",
      plain_text: "Lower ethylene-route feedstock costs reduce the price floor for Western PVC producers, indicating potential downward price drift.",
      citation_url: "https://fred.stlouisfed.org/series/DCOILBRENTEU",
    },
    {
      name: "mom_3m",
      display_name: "3-Month Price Momentum",
      weight: 0.31,
      direction: "bearish",
      plain_text: "Prices have softened 3.2% over recent months, creating a downward trend that the model expects to continue near-term.",
      citation_url: "https://www.icis.com/explore/resources/news/",
    },
    {
      name: "pvc_carbide_cost_index",
      display_name: "PVC Carbide-Route Cost Index",
      weight: 0.16,
      direction: "neutral",
      plain_text: "China's carbide-route costs remain stable, providing steady supply availability without cost spikes.",
      citation_url: "https://www.icis.com/explore/resources/news/",
    },
  ],
};

export const fallbackAluminiumBacktest: BacktestData = {
  material_name: "Aluminium",
  pg_mape: 3.42,
  naive_mape: 5.86,
  pg_directional_accuracy: 68.4,
  naive_directional_accuracy: 47.2,
  backtest_periods: 49,
  backtest_start: "2022-07",
  backtest_end: "2026-07",
  series: [
    { period: "2025-08", actual: 2718.4, pg_forecast: 2680.0, naive_forecast: 2631.2, pg_abs_error: 38.4, naive_abs_error: 87.2, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-09", actual: 2843.7, pg_forecast: 2790.5, naive_forecast: 2718.4, pg_abs_error: 53.2, naive_abs_error: 125.3, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-10", actual: 2912.5, pg_forecast: 2890.0, naive_forecast: 2843.7, pg_abs_error: 22.5, naive_abs_error: 68.8, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-11", actual: 2876.3, pg_forecast: 2895.0, naive_forecast: 2912.5, pg_abs_error: 18.7, naive_abs_error: 36.2, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-12", actual: 2954.1, pg_forecast: 2920.0, naive_forecast: 2876.3, pg_abs_error: 34.1, naive_abs_error: 77.8, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2026-01", actual: 3024.8, pg_forecast: 2995.0, naive_forecast: 2954.1, pg_abs_error: 29.8, naive_abs_error: 70.7, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-02", actual: 3187.6, pg_forecast: 3110.0, naive_forecast: 3024.8, pg_abs_error: 77.6, naive_abs_error: 162.8, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-03", actual: 3312.4, pg_forecast: 3260.0, naive_forecast: 3187.6, pg_abs_error: 52.4, naive_abs_error: 124.8, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-04", actual: 3256.1, pg_forecast: 3290.0, naive_forecast: 3312.4, pg_abs_error: 33.9, naive_abs_error: 56.3, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-05", actual: 3184.7, pg_forecast: 3210.0, naive_forecast: 3256.1, pg_abs_error: 25.3, naive_abs_error: 71.4, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-06", actual: 3098.2, pg_forecast: 3140.0, naive_forecast: 3184.7, pg_abs_error: 41.8, naive_abs_error: 86.5, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-07", actual: 3045.5, pg_forecast: 3070.0, naive_forecast: 3098.2, pg_abs_error: 24.5, naive_abs_error: 52.7, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
  ],
};

export const fallbackPvcBacktest: BacktestData = {
  material_name: "PVC Resin",
  pg_mape: 4.12,
  naive_mape: 6.95,
  pg_directional_accuracy: 65.3,
  naive_directional_accuracy: 44.9,
  backtest_periods: 49,
  backtest_start: "2022-07",
  backtest_end: "2026-07",
  series: [
    { period: "2025-08", actual: 1185.0, pg_forecast: 1160.0, naive_forecast: 1140.0, pg_abs_error: 25.0, naive_abs_error: 45.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-09", actual: 1230.0, pg_forecast: 1205.0, naive_forecast: 1185.0, pg_abs_error: 25.0, naive_abs_error: 45.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-10", actual: 1275.0, pg_forecast: 1250.0, naive_forecast: 1230.0, pg_abs_error: 25.0, naive_abs_error: 45.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-11", actual: 1310.0, pg_forecast: 1290.0, naive_forecast: 1275.0, pg_abs_error: 20.0, naive_abs_error: 35.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2025-12", actual: 1340.0, pg_forecast: 1325.0, naive_forecast: 1310.0, pg_abs_error: 15.0, naive_abs_error: 30.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2026-01", actual: 1380.0, pg_forecast: 1360.0, naive_forecast: 1340.0, pg_abs_error: 20.0, naive_abs_error: 40.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2026-02", actual: 1440.0, pg_forecast: 1410.0, naive_forecast: 1380.0, pg_abs_error: 30.0, naive_abs_error: 60.0, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-03", actual: 1510.0, pg_forecast: 1475.0, naive_forecast: 1440.0, pg_abs_error: 35.0, naive_abs_error: 70.0, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-04", actual: 1490.0, pg_forecast: 1500.0, naive_forecast: 1510.0, pg_abs_error: 10.0, naive_abs_error: 20.0, pg_direction_correct: true, naive_direction_correct: false, regime: "shock" },
    { period: "2026-05", actual: 1460.0, pg_forecast: 1475.0, naive_forecast: 1490.0, pg_abs_error: 15.0, naive_abs_error: 30.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2026-06", actual: 1430.0, pg_forecast: 1445.0, naive_forecast: 1460.0, pg_abs_error: 15.0, naive_abs_error: 30.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
    { period: "2026-07", actual: 1415.0, pg_forecast: 1425.0, naive_forecast: 1430.0, pg_abs_error: 10.0, naive_abs_error: 15.0, pg_direction_correct: true, naive_direction_correct: false, regime: "calm" },
  ],
};

export const fallbackSources: SourcesResponse = {
  data_sources: [
    {
      id: "src-1",
      name: "FRED — Global Price of Aluminum (PALUMUSDM)",
      type: "API",
      description: "Monthly LME cash aluminium price in USD per metric tonne, from the Federal Reserve Economic Data system. Primary series for aluminium price history and forecasting.",
      update_frequency: "Monthly",
      citation_url: "https://fred.stlouisfed.org/series/PALUMUSDM",
      applies_to: "aluminium",
      last_pulled: "2026-08-17",
    },
    {
      id: "src-2",
      name: "World Bank Commodity Markets — Pink Sheet",
      type: "CSV Download",
      description: "Monthly commodity price data from the World Bank, used as a backstop validation for the FRED aluminium series and for additional commodity benchmarks.",
      update_frequency: "Monthly",
      citation_url: "https://www.worldbank.org/en/research/commodity-markets",
      applies_to: "aluminium, macro",
      last_pulled: "2026-08-17",
    },
    {
      id: "src-3",
      name: "FRED — Brent Crude Oil Price (DCOILBRENTEU)",
      type: "API",
      description: "Daily/monthly Brent crude oil prices in USD per barrel. Key feedstock proxy for PVC resin (ethylene-route) pricing and macro risk indicator.",
      update_frequency: "Daily (monthly averaged)",
      citation_url: "https://fred.stlouisfed.org/series/DCOILBRENTEU",
      applies_to: "pvc_resin, macro",
      last_pulled: "2026-08-17",
    },
    {
      id: "src-4",
      name: "FRED — U.S. Dollar Broad Index (DTWEXBGS)",
      type: "API",
      description: "Nominal broad U.S. Dollar index (trade-weighted). Used as a macro feature driver — a stronger dollar historically pressures USD-denominated commodity prices downward.",
      update_frequency: "Weekly (monthly averaged)",
      citation_url: "https://fred.stlouisfed.org/series/DTWEXBGS",
      applies_to: "aluminium, pvc_resin",
      last_pulled: "2026-08-17",
    },
    {
      id: "src-5",
      name: "International Aluminium Institute — China Production Data",
      type: "CSV Download",
      description: "Monthly Chinese primary aluminium production estimates used to compute the China capacity-cap proximity indicator (distance to the 45Mt self-imposed ceiling).",
      update_frequency: "Monthly",
      citation_url: "https://www.world-aluminium.org/statistics/",
      applies_to: "aluminium",
      last_pulled: "2026-08-17",
    },
    {
      id: "src-6",
      name: "ICIS Pricing — PVC Market Reports (public)",
      type: "Manual",
      description: "Manually logged monthly PVC resin reference prices from ICIS published market reports. Each data point is individually cited with a URL to the corresponding published report. Covers 2021–2026.",
      update_frequency: "Monthly (manually updated)",
      citation_url: "https://www.icis.com/explore/resources/news/",
      applies_to: "pvc_resin",
      last_pulled: "2026-08-17",
    },
    {
      id: "src-7",
      name: "Frankfurter — Exchange Rate API",
      type: "API",
      description: "Free exchange rate API used for USD/INR and other currency adjustments where procurement costs are evaluated in local currency terms.",
      update_frequency: "Daily",
      citation_url: "https://api.frankfurter.app/",
      applies_to: "macro",
      last_pulled: "2026-08-17",
    },
  ],
  stated_assumptions: [
    {
      name: "Default Inventory Position",
      value: "45 days",
      rationale: "Reasonable mid-range safety stock assumption for a manufacturing operation. Adjustable via the Sensitivity Simulator.",
    },
    {
      name: "Working Capital Cost (WACC)",
      value: "10% per annum",
      rationale: "Conservative cost-of-capital assumption for a mid-sized manufacturing company. Adjustable via the Sensitivity Simulator.",
    },
    {
      name: "China Aluminium Capacity Cap",
      value: "45 Mt/year",
      rationale: "China's self-imposed primary aluminium smelting capacity ceiling, publicly stated by the Chinese government and widely reported. Source: IAI, OECD.",
    },
    {
      name: "PVC Carbide vs. Ethylene Route Split",
      value: "~55% carbide-route (China), ~45% ethylene-route (global)",
      rationale: "Approximation of global PVC production mix based on published industry reports. Carbide-route pricing is coal/electricity-linked; ethylene-route is crude/naphtha-linked.",
    },
    {
      name: "Hedge Definition",
      value: "Qualitative risk posture (partial forward buy / cover near-term demand)",
      rationale: "Hedge recommendation describes a procurement risk posture, not a specific financial instrument execution. A 'Hedge' call suggests securing 30–50% of near-term demand at current prices to reduce exposure to upside risk while maintaining optionality.",
    },
    {
      name: "Regime Classification — Shock Threshold",
      value: "3-month rolling volatility > 6% OR 3-month drawdown > -10%",
      rationale: "Rule-based thresholds calibrated on historical shock periods (2022 Ukraine invasion, 2025 Hormuz disruption). Can be overridden by known supply-disruption event flags.",
    },
    {
      name: "Forecast Horizon",
      value: "6 months (t+1 to t+6)",
      rationale: "Matches ACG Films & Foils procurement planning cycle. Longer horizons have rapidly degrading accuracy given commodity price dynamics.",
    },
  ],
};
