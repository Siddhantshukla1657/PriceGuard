"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, HelpCircle, Sparkles, Compass } from "lucide-react";
import { ExplanationData } from "@/lib/types";

interface ExplanationPanelProps {
  explanation: ExplanationData;
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({ explanation }) => {
  const [isOpen, setIsOpen] = useState(true);

  const { action, plain_language_text, factors } = explanation;

  return (
    <div className="pg-card bg-white overflow-hidden transition-all">
      {/* Header / Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-[#F7F5F0]/50 transition-colors text-left"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#1F4B43]/10 flex items-center justify-center text-[#1F4B43]">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#1A1A1A]">
              Why this call? — Factor Attribution & Evidence
            </h3>
            <p className="text-xs text-[#6B6459]">
              Plain-language explanation and SHAP-based feature importance weights.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#6B6459] font-medium">
          <span>{isOpen ? "Collapse" : "Expand"}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Expanded Content */}
      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t border-[#DDD7CC]/60 space-y-5">
          {/* Plain-Language Narrative */}
          <div className="p-4 rounded-xl bg-[#F7F5F0] border border-[#DDD7CC]/80">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-[#1F4B43] shrink-0 mt-0.5" />
              <p className="text-xs md:text-sm text-[#1A1A1A] leading-relaxed">
                {plain_language_text}
              </p>
            </div>
          </div>

          {/* Factor Breakdown List */}
          <div className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B6459] flex items-center justify-between">
              <span>Top Contributing Drivers</span>
              <span>Model Weight Attribution</span>
            </div>

            <div className="space-y-3">
              {factors.map((factor, idx) => {
                const weightPct = Math.round(factor.weight * 100);
                const isBullish = factor.direction === "bullish";
                const isBearish = factor.direction === "bearish";

                return (
                  <div
                    key={factor.name || idx}
                    className="p-3.5 rounded-lg border border-[#DDD7CC]/70 hover:border-[#DDD7CC] bg-[#FFFFFF] space-y-2 transition-all"
                  >
                    {/* Top Row: Name, Direction Badge, Weight Bar */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-[#1A1A1A]">
                          {factor.display_name}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                            isBullish
                              ? "bg-[#3A5A7A]/10 text-[#3A5A7A]"
                              : isBearish
                              ? "bg-[#9C5A3C]/10 text-[#9C5A3C]"
                              : "bg-[#6B6459]/10 text-[#6B6459]"
                          }`}
                        >
                          {factor.direction.toUpperCase()}
                        </span>
                      </div>

                      {/* Weight display & mini bar */}
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-[#F7F5F0] h-2 rounded-full overflow-hidden border border-[#DDD7CC]">
                          <div
                            className="bg-[#1F4B43] h-full rounded-full transition-all duration-500"
                            style={{ width: `${weightPct}%` }}
                          />
                        </div>
                        <span className="font-mono-numbers text-xs font-bold text-[#1A1A1A] w-8 text-right">
                          {weightPct}%
                        </span>
                      </div>
                    </div>

                    {/* Plain Text Description */}
                    <p className="text-xs text-[#6B6459] leading-relaxed">
                      {factor.plain_text}
                    </p>

                    {/* Citation Link */}
                    {factor.citation_url && (
                      <div className="pt-1 flex items-center justify-end">
                        <a
                          href={factor.citation_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#1F4B43] hover:underline font-medium"
                        >
                          <span>Verify Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
