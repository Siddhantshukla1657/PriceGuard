"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { BacktestData, MaterialId } from "@/lib/types";
import { CheckCircle2, TrendingUp, HelpCircle, ArrowUpRight, Award, ShieldCheck } from "lucide-react";

interface BacktestViewProps {
  aluminiumBacktest: BacktestData;
  pvcBacktest: BacktestData;
  initialMaterial?: MaterialId;
}

export const BacktestView: React.FC<BacktestViewProps> = ({
  aluminiumBacktest,
  pvcBacktest,
  initialMaterial = "aluminium",
}) => {
  const [selectedMat, setSelectedMat] = useState<MaterialId>(initialMaterial);

  const currentData = selectedMat === "aluminium" ? aluminiumBacktest : pvcBacktest;

  const {
    material_name,
    pg_mape,
    naive_mape,
    pg_directional_accuracy,
    naive_directional_accuracy,
    backtest_periods,
    backtest_start,
    backtest_end,
    series,
  } = currentData;

  const mapeImprovement = (((naive_mape - pg_mape) / naive_mape) * 100).toFixed(1);
  const dirDiff = (pg_directional_accuracy - naive_directional_accuracy).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header & Material Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#1A1A1A]">
            Walk-Forward Validation & Baseline Comparison
          </h2>
          <p className="text-xs text-[#6B6459] mt-0.5">
            Strict out-of-sample expanding window backtest evaluated against a naive benchmark ("Next Month = This Month").
          </p>
        </div>

        {/* Material Switcher */}
        <div className="inline-flex p-1 bg-[#FFFFFF] rounded-lg border border-[#DDD7CC]">
          <button
            onClick={() => setSelectedMat("aluminium")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              selectedMat === "aluminium"
                ? "bg-[#1F4B43] text-white shadow-xs"
                : "text-[#6B6459] hover:text-[#1A1A1A]"
            }`}
          >
            Aluminium Benchmark
          </button>
          <button
            onClick={() => setSelectedMat("pvc_resin")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              selectedMat === "pvc_resin"
                ? "bg-[#1F4B43] text-white shadow-xs"
                : "text-[#6B6459] hover:text-[#1A1A1A]"
            }`}
          >
            PVC Resin Benchmark
          </button>
        </div>
      </div>

      {/* High-Level Scorecards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Forecast Accuracy (MAPE) Card */}
        <div className="pg-card p-5 bg-white space-y-2 border border-[#DDD7CC]">
          <div className="text-[11px] font-semibold text-[#6B6459] uppercase tracking-wider">
            Forecast Error (MAPE)
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono-numbers text-3xl font-bold text-[#1F4B43]">
              {pg_mape}%
            </span>
            <span className="text-xs text-[#6B6459] line-through font-mono-numbers">
              {naive_mape}% (Naive)
            </span>
          </div>
          <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{mapeImprovement}% lower error vs baseline</span>
          </div>
        </div>

        {/* Directional Accuracy Card */}
        <div className="pg-card p-5 bg-white space-y-2 border border-[#DDD7CC]">
          <div className="text-[11px] font-semibold text-[#6B6459] uppercase tracking-wider">
            Directional Accuracy
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono-numbers text-3xl font-bold text-[#1F4B43]">
              {pg_directional_accuracy}%
            </span>
            <span className="text-xs text-[#6B6459] line-through font-mono-numbers">
              {naive_directional_accuracy}% (Naive)
            </span>
          </div>
          <div className="text-[11px] text-[#1F4B43] font-medium flex items-center gap-1">
            <Award className="w-3.5 h-3.5" />
            <span>+{dirDiff}% directional edge (Target: &gt;60%)</span>
          </div>
        </div>

        {/* Backtest Window */}
        <div className="pg-card p-5 bg-white space-y-2 border border-[#DDD7CC]">
          <div className="text-[11px] font-semibold text-[#6B6459] uppercase tracking-wider">
            Validation Window
          </div>
          <div className="font-mono-numbers text-xl font-bold text-[#1A1A1A]">
            {backtest_periods} Monthly Cycles
          </div>
          <div className="text-[11px] text-[#6B6459]">
            {backtest_start} to {backtest_end}
          </div>
        </div>

        {/* Validation Standard */}
        <div className="pg-card p-5 bg-white space-y-2 border border-[#DDD7CC]">
          <div className="text-[11px] font-semibold text-[#6B6459] uppercase tracking-wider">
            Methodology
          </div>
          <div className="text-sm font-semibold text-[#1A1A1A] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1F4B43]" />
            Walk-Forward Expanding
          </div>
          <div className="text-[11px] text-[#6B6459] leading-tight">
            No look-ahead leakage; models retrained on history up to t-1.
          </div>
        </div>
      </div>

      {/* Historical Forecast vs Actual Comparison Chart */}
      <div className="pg-card p-6 bg-white space-y-4 border border-[#DDD7CC]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-lg text-[#1A1A1A]">
              Historical Backtest Series: PriceGuard vs. Actual Price
            </h3>
            <p className="text-xs text-[#6B6459]">
              Visualizing predictions at each rolling month vs actual market outturns.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#1A1A1A] inline-block" />
              <span className="text-[#1A1A1A]">Actual Price</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#1F4B43] border-t border-dashed border-[#1F4B43] inline-block" />
              <span className="text-[#1F4B43] font-semibold">PriceGuard Forecast</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#9C5A3C] opacity-60 inline-block" />
              <span className="text-[#9C5A3C]">Naive Baseline</span>
            </div>
          </div>
        </div>

        <div className="h-[340px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={series} margin={{ top: 10, right: 20, left: 10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DDD7CC" vertical={false} opacity={0.6} />

              <XAxis
                dataKey="period"
                stroke="#6B6459"
                tick={{ fontSize: 11, fontFamily: "var(--font-ibm-plex-mono)" }}
                tickLine={false}
                dy={8}
              />

              <YAxis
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
                    <div className="bg-white border border-[#DDD7CC] p-3 rounded-lg shadow-md text-xs space-y-1.5 min-w-[190px]">
                      <div className="font-mono-numbers font-semibold text-[#1A1A1A] pb-1 border-b border-[#DDD7CC]">
                        Period: {label}
                      </div>
                      <div className="flex justify-between items-center text-[#1A1A1A]">
                        <span>Actual Spot:</span>
                        <span className="font-mono-numbers font-bold">${pt?.actual?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#1F4B43]">
                        <span>PriceGuard Call:</span>
                        <span className="font-mono-numbers font-bold">${pt?.pg_forecast?.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#9C5A3C]">
                        <span>Naive (t-1):</span>
                        <span className="font-mono-numbers">${pt?.naive_forecast?.toLocaleString()}</span>
                      </div>
                      <div className="pt-1 border-t border-[#DDD7CC]/50 text-[10px] text-[#6B6459]">
                        PG Error: ${pt?.pg_abs_error} vs Naive: ${pt?.naive_abs_error}
                      </div>
                    </div>
                  );
                }}
              />

              <Line
                type="monotone"
                dataKey="actual"
                stroke="#1A1A1A"
                strokeWidth={2.5}
                dot={{ r: 2 }}
              />

              <Line
                type="monotone"
                dataKey="pg_forecast"
                stroke="#1F4B43"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 2 }}
              />

              <Line
                type="monotone"
                dataKey="naive_forecast"
                stroke="#9C5A3C"
                strokeWidth={1.5}
                strokeOpacity={0.6}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
