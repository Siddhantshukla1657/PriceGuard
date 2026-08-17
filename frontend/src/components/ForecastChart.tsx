"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { ForecastData } from "@/lib/types";
import { Info, HelpCircle } from "lucide-react";

interface ForecastChartProps {
  data: ForecastData;
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ data }) => {
  const [showConfidence, setShowConfidence] = useState(true);

  const { history, forecast, unit, material_name, regime_label } = data;

  // Merge history and forecast into continuous chart data
  // For the area fill (p10-p90 spread):
  // Recharts Area can use [p10, p90] range or p10 + (p90-p10) spread
  const chartData = [
    ...history.map((h) => ({
      month: h.month,
      actual: h.p50,
      p50: null,
      p10: null,
      p90: null,
      band: null,
      isHistorical: true,
      regime: h.regime_label,
    })),
    // Stitch connection point (last historical point connects to forecast)
    ...(history.length > 0
      ? [
          {
            month: history[history.length - 1].month,
            actual: history[history.length - 1].p50,
            p50: history[history.length - 1].p50,
            p10: history[history.length - 1].p50,
            p90: history[history.length - 1].p50,
            band: [history[history.length - 1].p50, history[history.length - 1].p50],
            isHistorical: false,
            regime: regime_label,
          },
        ]
      : []),
    ...forecast.map((f) => ({
      month: f.month,
      actual: null,
      p50: f.p50,
      p10: f.p10,
      p90: f.p90,
      band: [f.p10, f.p90],
      isHistorical: false,
      regime: f.regime_label,
    })),
  ];

  // Min and max for Y-Axis bounds with padding
  const allValues = [
    ...history.map((h) => h.p50),
    ...forecast.flatMap((f) => [f.p10, f.p50, f.p90]),
  ].filter(Boolean);

  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  const yDomain = [
    Math.floor((minVal * 0.95) / 100) * 100,
    Math.ceil((maxVal * 1.05) / 100) * 100,
  ];

  const lastHistoryMonth = history[history.length - 1]?.month;

  return (
    <div className="pg-card p-6 bg-white space-y-4">
      {/* Chart Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-lg text-[#1A1A1A]">
              {material_name} 6-Month Quantile Forecast
            </h3>
            <span className="text-xs font-mono-numbers px-2 py-0.5 rounded bg-[#F7F5F0] text-[#6B6459] border border-[#DDD7CC]">
              {unit}
            </span>
          </div>
          <p className="text-xs text-[#6B6459] mt-0.5">
            Probabilistic 10th, 50th (median), and 90th percentile trajectories conditioned on market regime.
          </p>
        </div>

        {/* Legend / Toggles */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#3A5A7A] inline-block" />
            <span className="text-[#6B6459]">Historical Actual</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-[#1F4B43] border-t-2 border-dashed border-[#1F4B43] inline-block" />
            <span className="text-[#1A1A1A] font-semibold">p50 Forecast</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3 h-2 bg-[#1F4B43]/20 rounded-xs border border-[#1F4B43]/30 inline-block" />
            <span className="text-[#6B6459]">10th–90th Confidence Band</span>
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-[360px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
            <defs>
              <linearGradient id="confidenceBand" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1F4B43" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#1F4B43" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#DDD7CC" vertical={false} opacity={0.6} />

            <XAxis
              dataKey="month"
              stroke="#6B6459"
              tick={{ fontSize: 11, fontFamily: "var(--font-ibm-plex-mono)" }}
              tickLine={false}
              dy={8}
            />

            <YAxis
              domain={yDomain}
              stroke="#6B6459"
              tick={{ fontSize: 11, fontFamily: "var(--font-ibm-plex-mono)" }}
              tickLine={false}
              tickFormatter={(v) => `$${v.toLocaleString()}`}
              dx={-5}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const pt = payload[0]?.payload;
                return (
                  <div className="bg-[#FFFFFF] border border-[#DDD7CC] p-3 rounded-lg shadow-md text-xs space-y-1.5 min-w-[170px]">
                    <div className="font-mono-numbers font-semibold text-[#1A1A1A] pb-1 border-b border-[#DDD7CC]">
                      {label} {pt?.isHistorical ? "(Historical)" : "(Forecast Period)"}
                    </div>

                    {pt?.actual !== null && pt?.actual !== undefined && (
                      <div className="flex justify-between items-center text-[#3A5A7A]">
                        <span>Actual Price:</span>
                        <span className="font-mono-numbers font-bold">${pt.actual.toLocaleString()}</span>
                      </div>
                    )}

                    {pt?.p50 !== null && pt?.p50 !== undefined && (
                      <>
                        <div className="flex justify-between items-center text-[#1F4B43]">
                          <span className="font-medium">p50 Expected:</span>
                          <span className="font-mono-numbers font-bold">${pt.p50.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[#6B6459] text-[11px]">
                          <span>p10 (Downside):</span>
                          <span className="font-mono-numbers">${pt.p10?.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[#6B6459] text-[11px]">
                          <span>p90 (Upside):</span>
                          <span className="font-mono-numbers">${pt.p90?.toLocaleString()}</span>
                        </div>
                      </>
                    )}
                  </div>
                );
              }}
            />

            {/* Forecast Boundary Line */}
            {lastHistoryMonth && (
              <ReferenceLine
                x={lastHistoryMonth}
                stroke="#6B6459"
                strokeDasharray="4 4"
                label={{
                  value: "Today / Forecast Horizon →",
                  position: "top",
                  fill: "#6B6459",
                  fontSize: 10,
                  fontFamily: "var(--font-ibm-plex-mono)",
                }}
              />
            )}

            {/* Shaded p10-p90 Confidence Area */}
            {showConfidence && (
              <Area
                type="monotone"
                dataKey="band"
                stroke="none"
                fill="url(#confidenceBand)"
                connectNulls
              />
            )}

            {/* Historical Actual Line */}
            <Line
              type="monotone"
              dataKey="actual"
              stroke="#3A5A7A"
              strokeWidth={2.5}
              dot={{ r: 2.5, fill: "#3A5A7A" }}
              activeDot={{ r: 5 }}
            />

            {/* Forecast p50 Line */}
            <Line
              type="monotone"
              dataKey="p50"
              stroke="#1F4B43"
              strokeWidth={2.5}
              strokeDasharray="4 4"
              dot={{ r: 3, fill: "#1F4B43" }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Insight */}
      <div className="flex items-center justify-between text-[11px] text-[#6B6459] pt-2 border-t border-[#DDD7CC]/60">
        <div className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#1F4B43]" />
          <span>
            {material_name === "Aluminium"
              ? "China capacity ceiling proximity drives steady structural support through Q4 2026."
              : "Feedstock proxy spread (Carbide vs Ethylene) reflects balanced capacity in Asia."}
          </span>
        </div>
        <span className="font-mono-numbers text-[10px]">Model: LightGBM Quantile α={"{0.10, 0.50, 0.90}"}</span>
      </div>
    </div>
  );
};
