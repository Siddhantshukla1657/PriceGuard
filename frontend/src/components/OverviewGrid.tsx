"use client";

import React from "react";
import { MaterialInfo, MaterialId } from "@/lib/types";
import { TrendingUp, TrendingDown, ArrowRight, ShieldAlert, Sparkles, Layers, ShieldCheck } from "lucide-react";

interface OverviewGridProps {
  materials: MaterialInfo[];
  onSelectMaterial: (mat: MaterialId) => void;
  onOpenSimulator: () => void;
}

export const OverviewGrid: React.FC<OverviewGridProps> = ({
  materials,
  onSelectMaterial,
  onOpenSimulator,
}) => {
  return (
    <div className="space-y-6">
      {/* Overview Hero Banner */}
      <div className="bg-gradient-to-r from-[#1F4B43] to-[#15342E] rounded-2xl p-7 text-white shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative z-10 max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium border border-white/15">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>AI Procurement Decision Intelligence</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight">
            Raw Material Strategy at a Glance
          </h2>
          <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
            Aluminium and PVC resin represent ~70% of ACG Films & Foils manufacturing cost. PriceGuard transforms 3–6 month probabilistic price curves into immediate, explainable purchasing actions.
          </p>
        </div>

        {/* Brand Emblem Widget */}
        <div className="relative z-10 hidden sm:flex items-center justify-center p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs shadow-inner self-center">
          <img
            src="/logos/without text.svg"
            alt="PriceGuard Logo"
            className="w-16 h-16 object-contain brightness-0 invert opacity-95"
          />
        </div>

        {/* Decorative background circle */}
        <div className="absolute right-0 top-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white/5 blur-3xl pointer-events-none" />
      </div>

      {/* Material Decision Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {materials.map((mat) => {
          const isAlum = mat.id === "aluminium";
          const rec = mat.recommendation || (isAlum ? "HEDGE" : "WAIT");
          const confidence = mat.recommendation_confidence || (isAlum ? 0.82 : 0.76);

          const badgeStyles = {
            BUY: "bg-[#1F4B43] text-white border-[#1F4B43]",
            WAIT: "bg-[#B8862E] text-white border-[#B8862E]",
            HEDGE: "bg-[#7A3B69] text-white border-[#7A3B69]",
          }[rec] || "bg-[#1A1A1A] text-white border-[#1A1A1A]";

          return (
            <div
              key={mat.id}
              className="pg-card p-6 bg-white flex flex-col justify-between hover:shadow-md transition-all duration-300 border border-[#DDD7CC]"
            >
              <div className="space-y-4">
                {/* Header: Name, Unit, Category */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-xl text-[#1A1A1A]">
                        {mat.display_name}
                      </h3>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F7F5F0] text-[#6B6459] border border-[#DDD7CC]">
                        {mat.category.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B6459] mt-0.5">
                      {isAlum ? "70% of Cold-Form & Blister Foil Cost" : "70% of Rigid Blister Film Cost"}
                    </p>
                  </div>

                  {/* Recommendation Badge */}
                  <div className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide border shadow-xs ${badgeStyles}`}>
                    {rec}
                  </div>
                </div>

                {/* Price & Confidence Metrics */}
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-[#F7F5F0] border border-[#DDD7CC]/70">
                  <div>
                    <div className="text-[11px] text-[#6B6459]">Current Spot Price</div>
                    <div className="font-mono-numbers text-xl font-bold text-[#1A1A1A]">
                      ${mat.current_price?.toLocaleString()}
                      <span className="text-[11px] font-normal text-[#6B6459] ml-1">{mat.unit}</span>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] text-[#6B6459]">Decision Confidence</div>
                    <div className="font-mono-numbers text-xl font-bold text-[#1F4B43]">
                      {(confidence * 100).toFixed(0)}%
                    </div>
                  </div>
                </div>

                {/* Key Driver Summary */}
                <div className="text-xs text-[#6B6459] leading-relaxed">
                  {isAlum ? (
                    <div className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C24E2E] mt-1.5 shrink-0" />
                      <span>
                        <strong>Shock Regime Alert:</strong> China production approaching 45Mt cap (99.8%) with elevated 3-month volatility. Recommendation is to hedge near-term exposure.
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1F4B43] mt-1.5 shrink-0" />
                      <span>
                        <strong>Calm Market Regime:</strong> Ethylene & crude feedstock costs softening in Asia. Adequate 45-day stock allows waiting for cheaper entry.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Link */}
              <div className="pt-5 mt-5 border-t border-[#DDD7CC]/60 flex items-center justify-between">
                <button
                  onClick={() => onSelectMaterial(mat.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F4B43] hover:text-[#15342E] transition-colors cursor-pointer"
                >
                  <span>Open Deep-Dive Forecast & SHAP Evidence</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Simulator Quick Trigger Card */}
      <div className="p-5 rounded-xl border border-[#DDD7CC] bg-[#FFFFFF] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#1F4B43]/10 flex items-center justify-center text-[#1F4B43]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-semibold text-sm text-[#1A1A1A]">
              Test Custom Inventory & Cost Scenarios
            </h4>
            <p className="text-xs text-[#6B6459]">
              Adjust days on hand (15–90d) and WACC rate (4–20%) to observe live threshold boundary shifts.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenSimulator}
          className="px-4 py-2 bg-[#1F4B43] hover:bg-[#15342E] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
        >
          Launch Sensitivity Simulator
        </button>
      </div>
    </div>
  );
};
