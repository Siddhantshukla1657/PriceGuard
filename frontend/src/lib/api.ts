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

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "/api";

async function fetchWithError<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`API Error ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

export async function getMaterials(inventoryDays?: number, waccPct?: number): Promise<MaterialInfo[]> {
  const params = new URLSearchParams();
  if (inventoryDays !== undefined) params.append("inventory_days", inventoryDays.toString());
  if (waccPct !== undefined) params.append("wacc_pct", waccPct.toString());
  const query = params.toString() ? `?${params.toString()}` : "";
  return fetchWithError<MaterialInfo[]>(`${API_BASE}/materials${query}`);
}

export async function getForecast(materialId: MaterialId): Promise<ForecastData> {
  return fetchWithError<ForecastData>(`${API_BASE}/forecast/${materialId}`);
}

export async function getRecommendation(
  materialId: MaterialId,
  inventoryDays?: number,
  waccPct?: number
): Promise<RecommendationData> {
  const params = new URLSearchParams();
  if (inventoryDays !== undefined) params.append("inventory_days", inventoryDays.toString());
  if (waccPct !== undefined) params.append("wacc_pct", waccPct.toString());
  const query = params.toString() ? `?${params.toString()}` : "";
  return fetchWithError<RecommendationData>(`${API_BASE}/recommendation/${materialId}${query}`);
}

export async function getExplanation(recommendationId: string): Promise<ExplanationData> {
  return fetchWithError<ExplanationData>(`${API_BASE}/explain/${recommendationId}`);
}

export async function getBacktest(materialId: MaterialId): Promise<BacktestData> {
  return fetchWithError<BacktestData>(`${API_BASE}/backtest/${materialId}`);
}

export async function getSources(): Promise<SourcesResponse> {
  return fetchWithError<SourcesResponse>(`${API_BASE}/sources`);
}

export async function simulateDecision(
  materialId: MaterialId,
  inventoryDays: number,
  waccPct: number
): Promise<SimulationResult> {
  return fetchWithError<SimulationResult>(`${API_BASE}/decision/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      material_id: materialId,
      inventory_days: inventoryDays,
      wacc_pct: waccPct,
    }),
  });
}

export async function refreshDataPipeline(
  token: string = "priceguard-refresh-2026"
): Promise<{ status: string; message: string }> {
  return fetchWithError<{ status: string; message: string }>(`${API_BASE}/data/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-refresh-token": token,
    },
  });
}
