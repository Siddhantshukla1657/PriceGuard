"use client";

import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, ShieldAlert, Sparkles, TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import { RecommendationData, MaterialId } from "@/lib/types";

interface VerdictCardProps {
  recommendation: RecommendationData;
  materialId: MaterialId;
  currentPrice: number;
  unit: string;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({
  recommendation,
  materialId,
  currentPrice,
  unit,
}) => {
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const { action, confidence, one_line_reason, regime_label, p10, p50, p90 } = recommendation;

  // Expected movement from current price to p50
  const expectedChangePct = currentPrice > 0 ? ((p50 - currentPrice) / currentPrice) * 100 : 0;
  const isUp = expectedChangePct >= 0;

  // Color mappings per design specification
  const config = {
    BUY: {
      bg: "bg-[#1F4B43]",
      border: "border-[#1F4B43]",
      text: "text-white",
      badge: "bg-white/15 text-white",
      subtext: "text-[#E3ECE9]",
      tag: "Immediate Restock / Buy Now",
    },
    WAIT: {
      bg: "bg-[#B8862E]",
      border: "border-[#B8862E]",
      text: "text-white",
      badge: "bg-white/15 text-white",
      subtext: "text-[#FDF5E6]",
      tag: "Hold Off / Favorable Entry Pending",
    },
    HEDGE: {
      bg: "bg-[#7A3B69]",
      border: "border-[#7A3B69]",
      text: "text-white",
      badge: "bg-white/15 text-white",
      subtext: "text-[#F5EAF2]",
      tag: "Cover Near-Term Demand / Risk Posture",
    },
  }[action] || {
    bg: "bg-[#1A1A1A]",
    border: "border-[#1A1A1A]",
    text: "text-white",
    badge: "bg-white/15 text-white",
    subtext: "text-[#DDD7CC]",
    tag: "Standard Recommendation",
  };

  const isShock = regime_label === "shock";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl p-7 transition-all ${config.bg} ${config.text} ${
        isShock ? "border-beam-active ring-2 ring-[#C24E2E]/80 shadow-lg" : "shadow-sm border border-[#DDD7CC]"
      }`}
    >
      {/* Background Accent Gradients */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />

      {/* Header Row: Logo, Material, Tag & Regime Indicator */}
      <div className="flex items-center justify-between relative z-10 mb-4">
        <div className="flex items-center gap-2.5">
          <img
            src="/logos/without text.svg"
            alt="PriceGuard"
            className="w-4 h-4 object-contain brightness-0 invert opacity-90"
          />
          <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
            {materialId === "aluminium" ? "Aluminium Strategy" : "PVC Resin Strategy"}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${config.badge}`}>
            {config.tag}
          </span>
        </div>

        {isShock && (
          <div className="flex items-center gap-1 bg-[#C24E2E] text-white px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide shadow-xs animate-bounce">
            <ShieldAlert className="w-3 h-3" />
            SHOCK ALERT
          </div>
        )}
      </div>

      {/* Hero Verdict Word (Fraunces Serif) */}
      <div className="relative z-10 mb-4">
        <div className="flex items-baseline gap-4">
          <h2 className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-white uppercase drop-shadow-xs">
            {action}
          </h2>
          <div className="flex flex-col">
            <span className="text-[11px] text-white/70 font-medium">Confidence Score</span>
            <span className="font-mono-numbers text-xl font-bold text-white">
              {(confidence * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* Plain-Language Rationale (Public Sans) */}
      <p className={`relative z-10 text-sm md:text-base leading-relaxed ${config.subtext} font-normal mb-6 max-w-2xl`}>
        {one_line_reason}
      </p>

      {/* Metrics Row & Feedback */}
      <div className="relative z-10 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
        {/* Expected Price & Quantile anchors */}
        <div className="flex items-center gap-6">
          <div>
            <div className="text-[10px] text-white/70">Current Market</div>
            <div className="font-mono-numbers text-sm font-semibold text-white">
              ${currentPrice.toLocaleString()} <span className="text-[10px] text-white/60 font-normal">{unit}</span>
            </div>
          </div>

          <div className="flex items-center text-white/40">
            <ArrowRight className="w-4 h-4" />
          </div>

          <div>
            <div className="text-[10px] text-white/70">Forecast (p50 Avg)</div>
            <div className="font-mono-numbers text-sm font-semibold text-white flex items-center gap-1">
              ${p50.toLocaleString()}
              <span className={`text-[11px] font-medium flex items-center ${isUp ? "text-emerald-300" : "text-amber-200"}`}>
                {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {expectedChangePct >= 0 ? "+" : ""}{expectedChangePct.toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="hidden sm:block">
            <div className="text-[10px] text-white/70">Probabilistic Range (p10–p90)</div>
            <div className="font-mono-numbers text-xs text-white/90">
              ${p10.toLocaleString()} – ${p90.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Lightweight Feedback Logging (As per design-concept.md Section 6) */}
        <div className="flex items-center gap-2 bg-black/15 px-3 py-1.5 rounded-lg text-xs text-white/90">
          <span className="text-[11px] text-white/75">Was this call useful?</span>
          <button
            onClick={() => setFeedback("up")}
            title="Helpful recommendation"
            className={`p-1 rounded hover:bg-white/20 transition-colors ${feedback === "up" ? "text-emerald-300 bg-white/20" : "text-white/70"}`}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setFeedback("down")}
            title="Unhelpful or disagree"
            className={`p-1 rounded hover:bg-white/20 transition-colors ${feedback === "down" ? "text-amber-300 bg-white/20" : "text-white/70"}`}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
