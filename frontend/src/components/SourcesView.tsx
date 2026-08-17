"use client";

import React, { useState } from "react";
import { SourcesResponse } from "@/lib/types";
import { ExternalLink, Search, ShieldCheck, CheckCircle2, FileText, Info } from "lucide-react";

interface SourcesViewProps {
  sources: SourcesResponse;
}

export const SourcesView: React.FC<SourcesViewProps> = ({ sources }) => {
  const [filterQuery, setFilterQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("ALL");

  const filteredSources = sources.data_sources.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(filterQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(filterQuery.toLowerCase()) ||
      s.applies_to.toLowerCase().includes(filterQuery.toLowerCase());
    const matchesType = selectedType === "ALL" || s.type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="font-display font-bold text-2xl text-[#1A1A1A]">
          Data Sources, Citations & Stated Assumptions
        </h2>
        <p className="text-xs text-[#6B6459] mt-0.5 max-w-3xl">
          PriceGuard is grounded 100% in free, public, and verifiable data feeds per hackathon transparency requirements. Every input carries a persistent citation URL.
        </p>
      </div>

      {/* Public Data Sources Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6B6459] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search feeds, series, or materials..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-white border border-[#DDD7CC] rounded-lg text-xs w-64 focus:outline-none focus:border-[#1F4B43]"
              />
            </div>

            {/* Type Filters */}
            <div className="inline-flex p-0.5 bg-[#FFFFFF] rounded-lg border border-[#DDD7CC] text-xs">
              {["ALL", "API", "CSV Download", "Manual"].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                    selectedType === type
                      ? "bg-[#1F4B43] text-white"
                      : "text-[#6B6459] hover:text-[#1A1A1A]"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs text-[#6B6459]">
            Showing <strong>{filteredSources.length}</strong> of {sources.data_sources.length} public feeds
          </div>
        </div>

        {/* Sources Table */}
        <div className="pg-card overflow-hidden bg-white border border-[#DDD7CC]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F5F0] border-b border-[#DDD7CC] text-[#6B6459] uppercase tracking-wider text-[10px] font-semibold">
                <tr>
                  <th className="py-3 px-4">Data Source / Series</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Applies To</th>
                  <th className="py-3 px-3">Frequency</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDD7CC]/60 text-[#1A1A1A]">
                {filteredSources.map((source) => (
                  <tr key={source.id} className="hover:bg-[#F7F5F0]/40 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-[#1A1A1A] max-w-[220px]">
                      {source.name}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-[#F7F5F0] text-[#6B6459] border border-[#DDD7CC] text-[10px] font-medium whitespace-nowrap">
                        {source.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#6B6459] font-mono-numbers text-[11px] uppercase">
                      {source.applies_to}
                    </td>
                    <td className="py-3.5 px-3 text-[#6B6459] whitespace-nowrap">
                      {source.update_frequency}
                    </td>
                    <td className="py-3.5 px-3 text-[#6B6459] leading-relaxed max-w-sm">
                      {source.description}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <a
                        href={source.citation_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F4B43] hover:underline"
                      >
                        <span>Verify Feed</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Stated Assumptions Section */}
      <div className="space-y-4">
        <div>
          <h3 className="font-display font-bold text-lg text-[#1A1A1A]">
            Stated Procurement Assumptions
          </h3>
          <p className="text-xs text-[#6B6459]">
            Parameters and baseline assumptions used by the Decision Engine.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.stated_assumptions.map((assump, idx) => (
            <div
              key={idx}
              className="pg-card p-4.5 bg-white border border-[#DDD7CC] space-y-2 hover:border-[#1F4B43]/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-xs text-[#1A1A1A]">{assump.name}</span>
                <span className="font-mono-numbers text-xs font-bold text-[#1F4B43] bg-[#1F4B43]/10 px-2 py-0.5 rounded">
                  {assump.value}
                </span>
              </div>
              <p className="text-xs text-[#6B6459] leading-relaxed">
                {assump.rationale}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
