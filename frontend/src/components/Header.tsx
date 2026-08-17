"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, Layers } from "lucide-react";
import { MaterialId } from "@/lib/types";

interface HeaderProps {
  activeMaterial: MaterialId;
  onSelectMaterial: (mat: MaterialId) => void;
  regime: "calm" | "shock";
  onRefresh: () => Promise<void>;
  isRefreshing: boolean;
  lastUpdated?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeMaterial,
  onSelectMaterial,
  regime,
  onRefresh,
  isRefreshing,
  lastUpdated = "August 2026",
}) => {
  const [tokenInput, setTokenInput] = useState(false);

  return (
    <header className="bg-[#FFFFFF] border-b border-[#DDD7CC] px-8 py-3.5 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Material Quick Switcher Tabs & Logo */}
      <div className="flex items-center gap-3">
        <img
          src="/logos/without text.svg"
          alt="PriceGuard"
          className="w-5 h-5 object-contain opacity-85 hidden sm:block"
        />
        <div className="inline-flex p-1 bg-[#F7F5F0] rounded-lg border border-[#DDD7CC]/80">
          <button
            onClick={() => onSelectMaterial("aluminium")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeMaterial === "aluminium"
                ? "bg-[#FFFFFF] text-[#1A1A1A] shadow-xs"
                : "text-[#6B6459] hover:text-[#1A1A1A]"
            }`}
          >
            Aluminium (PALUMUSDM)
          </button>
          <button
            onClick={() => onSelectMaterial("pvc_resin")}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
              activeMaterial === "pvc_resin"
                ? "bg-[#FFFFFF] text-[#1A1A1A] shadow-xs"
                : "text-[#6B6459] hover:text-[#1A1A1A]"
            }`}
          >
            PVC Resin (Feedstock-Blended)
          </button>
        </div>

        {/* Material Tag */}
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[#6B6459] bg-[#F7F5F0] px-2.5 py-1 rounded-full border border-[#DDD7CC]/60">
          <Layers className="w-3 h-3 text-[#6B6459]" />
          {activeMaterial === "aluminium" ? "70% ACG Foil RM" : "70% ACG Blister RM"}
        </span>
      </div>

      {/* Right: Market Regime Status & Data Refresh */}
      <div className="flex items-center gap-3">
        {/* Regime Indicator */}
        {regime === "shock" ? (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C24E2E]/10 border border-[#C24E2E]/30 text-[#C24E2E] text-xs font-medium animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-[#C24E2E]" />
            <span>Elevated Risk (Shock Regime)</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F4B43]/10 border border-[#1F4B43]/30 text-[#1F4B43] text-xs font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#1F4B43]" />
            <span>Calm / Structural Drift</span>
          </div>
        )}

        {/* Data Refresh Action */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Trigger monthly data pipeline ingestion"
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F5F0] hover:bg-[#DDD7CC]/50 border border-[#DDD7CC] text-[#1A1A1A] text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#6B6459] ${isRefreshing ? "animate-spin text-[#1F4B43]" : ""}`} />
          <span className="hidden md:inline">{isRefreshing ? "Refreshing..." : "Refresh Data"}</span>
        </button>

        {/* Timestamp */}
        <div className="hidden lg:block text-right">
          <div className="text-[10px] text-[#6B6459]">Model Cadence</div>
          <div className="text-xs font-mono-numbers font-medium text-[#1A1A1A]">{lastUpdated}</div>
        </div>
      </div>
    </header>
  );
};
