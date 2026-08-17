export type MaterialId = "aluminium" | "pvc_resin";

export interface MaterialInfo {
  id: MaterialId;
  name: string;
  display_name: string;
  unit: string;
  category: string;
  current_price: number | null;
  current_date: string | null;
  recommendation: "BUY" | "WAIT" | "HEDGE" | null;
  recommendation_confidence: number | null;
  one_line_reason?: string | null;
  regime?: string | null;
}

export interface ForecastPoint {
  month: string;
  p10: number;
  p50: number;
  p90: number;
  regime_label: string;
  is_historical: boolean;
}

export interface ForecastData {
  material_id: MaterialId;
  material_name: string;
  unit: string;
  current_price: number;
  current_date: string;
  regime_label: "calm" | "shock";
  history: ForecastPoint[];
  forecast: ForecastPoint[];
}

export interface RecommendationData {
  id: string;
  material_id: MaterialId;
  material_name: string;
  action: "BUY" | "WAIT" | "HEDGE";
  confidence: number;
  one_line_reason: string;
  regime_label: "calm" | "shock";
  inventory_days_used: number;
  wacc_pct_used: number;
  p10: number;
  p50: number;
  p90: number;
  generated_at: string | null;
}

export interface FactorAttribution {
  name: string;
  display_name: string;
  weight: number;
  direction: "bullish" | "bearish" | "neutral";
  plain_text: string;
  citation_url: string;
}

export interface ExplanationData {
  recommendation_id: string;
  action: "BUY" | "WAIT" | "HEDGE" | string;
  plain_language_text: string;
  factors: FactorAttribution[];
}

export interface BacktestSeriesItem {
  period: string;
  actual: number;
  pg_forecast: number;
  naive_forecast: number;
  pg_abs_error: number;
  naive_abs_error: number;
  pg_direction_correct: boolean;
  naive_direction_correct: boolean;
  regime: string;
}

export interface BacktestData {
  material_name: string;
  pg_mape: number;
  naive_mape: number;
  pg_directional_accuracy: number;
  naive_directional_accuracy: number;
  backtest_periods: number;
  backtest_start: string;
  backtest_end: string;
  series: BacktestSeriesItem[];
}

export interface DataSourceItem {
  id: string;
  name: string;
  type: string;
  description: string;
  update_frequency: string;
  citation_url: string;
  applies_to: string;
  last_pulled: string | null;
}

export interface StatedAssumption {
  name: string;
  value: string;
  rationale: string;
}

export interface SourcesResponse {
  data_sources: DataSourceItem[];
  stated_assumptions: StatedAssumption[];
}

export interface SimulationResult {
  material_id: MaterialId;
  action: "BUY" | "WAIT" | "HEDGE";
  confidence: number;
  one_line_reason: string;
  inventory_days: number;
  wacc_pct: number;
  regime: "calm" | "shock";
  p10: number;
  p50: number;
  p90: number;
  current_price: number;
}
