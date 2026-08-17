"use client";

import React, { useState, useEffect } from "react";
import { MaterialId, SimulationResult } from "@/lib/types";
import { simulateDecision } from "@/lib/api";
import { Sliders, Sparkles, RotateCcw, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";

interface SimulatorViewProps {
  initialMaterial?: MaterialId;
  inventoryDays: number;
  waccPct: number;
  onInventoryChange: (days: number) => void;
  onWaccChange: (pct: number) => void;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({
  initialMaterial = "aluminium",
  inventoryDays,
  waccPct,
  onInventoryChange,
  onWaccChange,
}) => {
  const [material, setMaterial] = useState<MaterialId>(initialMaterial);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setIsLoading(true);
    setResult(null); // clear stale result immediately on param change
    simulateDecision(material, inventoryDays, waccPct)
      .then((res) => {
        if (isCurrent) {
          setResult(res);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [material, inventoryDays, waccPct]);

  // Scenario Presets
  const presets = [
    { label: "Low Inventory / Urgent (15d)", inv: 15, wacc: 10 },
    { label: "Standard Operating (45d, 10% WACC)", inv: 45, wacc: 10 },
    { label: "Excess Stock Buffer (85d)", inv: 85, wacc: 10 },
    { label: "High Interest Environment (18% WACC)", inv: 45, wacc: 18 },
  ];

  const action = result?.action ?? null;
  const badgeConfig = action ? ({
    BUY: { bg: "bg-[#1F4B43]", text: "text-white", border: "border-[#1F4B43]" },
    WAIT: { bg: "bg-[#B8862E]", text: "text-white", border: "border-[#B8862E]" },
    HEDGE: { bg: "bg-[#7A3B69]", text: "text-white", border: "border-[#7A3B69]" },
  }[action]) : { bg: "bg-[#DDD7CC]", text: "text-[#6B6459]", border: "border-[#DDD7CC]" };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="font-display font-bold text-2xl text-[#1A1A1A]">
          Decision Sensitivity Simulator
        </h2>
        <p className="text-xs text-[#6B6459] mt-0.5 max-w-3xl">
          Simulate how working capital constraints and warehouse inventory positions shift Buy / Wait / Hedge threshold boundaries in real time.
        </p>
      </div>

      {/* Main Grid: Controls on Left, Recalculated Verdict on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="pg-card p-6 bg-white border border-[#DDD7CC] space-y-5">
            <h3 className="font-display font-bold text-base text-[#1A1A1A] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#1F4B43]" /> Scenario Parameters
            </h3>

            {/* Material Picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1A1A1A]">Target Material</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMaterial("aluminium")}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all ${
                    material === "aluminium"
                      ? "bg-[#1F4B43] text-white border-[#1F4B43] shadow-xs"
                      : "bg-[#F7F5F0] text-[#6B6459] border-[#DDD7CC] hover:text-[#1A1A1A]"
                  }`}
                >
                  Aluminium
                </button>
                <button
                  onClick={() => setMaterial("pvc_resin")}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all ${
                    material === "pvc_resin"
                      ? "bg-[#1F4B43] text-white border-[#1F4B43] shadow-xs"
                      : "bg-[#F7F5F0] text-[#6B6459] border-[#DDD7CC] hover:text-[#1A1A1A]"
                  }`}
                >
                  PVC Resin
                </button>
              </div>
            </div>

            {/* Inventory Days Slider */}
            <div className="space-y-2 pt-2 border-t border-[#DDD7CC]/50">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#1A1A1A]">Current Inventory Position</span>
                <span className="font-mono-numbers font-bold text-[#1F4B43] text-sm">{inventoryDays} Days</span>
              </div>
              <input
                type="range"
                min={15}
                max={90}
                step={5}
                value={inventoryDays}
                onChange={(e) => onInventoryChange(Number(e.target.value))}
                className="w-full h-2 bg-[#DDD7CC] rounded-lg appearance-none cursor-pointer accent-[#1F4B43]"
              />
              <div className="flex justify-between text-[10px] text-[#6B6459]">
                <span>15d (Tight Supply)</span>
                <span>45d (Target)</span>
                <span>90d (High Buffer)</span>
              </div>
            </div>

            {/* Working Capital Rate Slider */}
            <div className="space-y-2 pt-2 border-t border-[#DDD7CC]/50">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#1A1A1A]">Working Capital Cost (WACC)</span>
                <span className="font-mono-numbers font-bold text-[#1F4B43] text-sm">{waccPct}% / year</span>
              </div>
              <input
                type="range"
                min={4}
                max={20}
                step={0.5}
                value={waccPct}
                onChange={(e) => onWaccChange(Number(e.target.value))}
                className="w-full h-2 bg-[#DDD7CC] rounded-lg appearance-none cursor-pointer accent-[#1F4B43]"
              />
              <div className="flex justify-between text-[10px] text-[#6B6459]">
                <span>4% (Low)</span>
                <span>10% (Default)</span>
                <span>20% (Tight Credit)</span>
              </div>
            </div>

            {/* Scenario Presets */}
            <div className="space-y-2 pt-3 border-t border-[#DDD7CC]/50">
              <label className="text-[11px] font-semibold text-[#6B6459] uppercase tracking-wider">
                Quick Scenario Presets
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {presets.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      onInventoryChange(p.inv);
                      onWaccChange(p.wacc);
                    }}
                    className="w-full text-left px-3 py-2 rounded bg-[#F7F5F0] hover:bg-[#DDD7CC]/50 text-xs text-[#1A1A1A] font-medium transition-colors border border-[#DDD7CC]/60"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Output: Simulated Live Verdict (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <div className="pg-card p-7 bg-white border border-[#DDD7CC] space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1F4B43]" />
                <h3 className="font-display font-bold text-lg text-[#1A1A1A]">
                  Simulated Procurement Call
                </h3>
              </div>
              <span className="text-xs font-mono-numbers px-2.5 py-1 rounded bg-[#F7F5F0] text-[#6B6459] border border-[#DDD7CC]">
                {material === "aluminium" ? "Aluminium" : "PVC Resin"}
              </span>
            </div>

            {/* Big Action Badge */}
            <div className={`p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${
              isLoading || !result
                ? "bg-[#F7F5F0] border-[#DDD7CC] animate-pulse"
                : "bg-[#F7F5F0] border-[#DDD7CC]"
            }`}>
              <div>
                <div className="text-xs text-[#6B6459] font-medium uppercase tracking-wider">
                  Simulated Verdict
                </div>
                <div className="font-display text-5xl font-bold tracking-tight text-[#1A1A1A] uppercase mt-1">
                  {isLoading || !action ? (
                    <span className="inline-block w-32 h-12 bg-[#DDD7CC] rounded-lg" />
                  ) : (
                    action
                  )}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-[#6B6459] font-medium">Confidence</div>
                <div className="font-mono-numbers text-3xl font-bold text-[#1F4B43]">
                  {isLoading || !result ? (
                    <span className="inline-block w-16 h-8 bg-[#DDD7CC] rounded" />
                  ) : (
                    `${(result.confidence * 100).toFixed(0)}%`
                  )}
                </div>
              </div>
            </div>

            {/* Recalculated Reason */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6B6459]">
                Adjusted Decision Rationale
              </h4>
              <p className={`text-sm text-[#1A1A1A] leading-relaxed p-4 rounded-xl bg-white border border-[#DDD7CC]/80 min-h-[3rem] ${
                isLoading ? "animate-pulse text-transparent bg-[#F7F5F0]" : ""
              }`}>
                {isLoading ? "Recalculating..." : (result?.one_line_reason ?? "—")}
              </p>
            </div>

            {/* Threshold Dynamics Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-[#F7F5F0] border border-[#DDD7CC]/60 text-xs">
                <div className="text-[#6B6459] text-[11px]">Spot Price</div>
                <div className={`font-mono-numbers font-bold text-[#1A1A1A] ${isLoading ? "animate-pulse text-[#DDD7CC]" : ""}`}>
                  {result ? `$${result.current_price?.toLocaleString()}` : "—"}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] border border-[#DDD7CC]/60 text-xs">
                <div className="text-[#6B6459] text-[11px]">Expected p50</div>
                <div className={`font-mono-numbers font-bold text-[#1F4B43] ${isLoading ? "animate-pulse text-[#DDD7CC]" : ""}`}>
                  {result ? `$${result.p50?.toLocaleString()}` : "—"}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F5F0] border border-[#DDD7CC]/60 text-xs col-span-2 sm:col-span-1">
                <div className="text-[#6B6459] text-[11px]">Market Regime</div>
                <div className={`font-mono-numbers font-bold uppercase text-[#1A1A1A] ${isLoading ? "animate-pulse text-[#DDD7CC]" : ""}`}>
                  {result?.regime ?? "—"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
