"use client";

import React from "react";
import {
  LayoutGrid,
  TrendingUp,
  LineChart,
  FileText,
  Sliders,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { MaterialId } from "@/lib/types";

export type NavTab = "overview" | "aluminium" | "pvc_resin" | "backtest" | "sources" | "simulator";

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  inventoryDays: number;
  onInventoryChange: (days: number) => void;
  waccPct: number;
  onWaccChange: (pct: number) => void;
  onResetParams: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  inventoryDays,
  onInventoryChange,
  waccPct,
  onWaccChange,
  onResetParams,
}) => {
  const navItems = [
    { id: "overview" as NavTab, label: "Overview", icon: LayoutGrid, count: "2" },
    { id: "aluminium" as NavTab, label: "Aluminium", icon: LineChart, badge: "Metal" },
    { id: "pvc_resin" as NavTab, label: "PVC Resin", icon: LineChart, badge: "Polymer" },
    { id: "backtest" as NavTab, label: "Backtest & Accuracy", icon: TrendingUp },
    { id: "sources" as NavTab, label: "Sources & Assumptions", icon: FileText },
    { id: "simulator" as NavTab, label: "Sensitivity Simulator", icon: Sliders },
  ];

  return (
    <aside className="w-64 bg-[#FFFFFF] border-r border-[#DDD7CC] flex flex-col justify-between h-screen fixed left-0 top-0 z-30 select-none">
      {/* Brand Header */}
      <div>
        <div className="p-5 border-b border-[#DDD7CC]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#F7F5F0] border border-[#DDD7CC] flex items-center justify-center p-1 shadow-2xs">
              <img
                src="/logos/without text.svg"
                alt="PriceGuard Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-[#1A1A1A] leading-tight">PriceGuard</h1>
              <p className="text-[11px] text-[#6B6459] font-medium tracking-wide">ACG Films & Foils Advisor</p>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#6B6459]">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? "bg-[#1F4B43]/10 text-[#1F4B43] font-semibold shadow-xs"
                    : "text-[#6B6459] hover:bg-[#F7F5F0] hover:text-[#1A1A1A]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? "text-[#1F4B43]" : "text-[#6B6459]"}`} strokeWidth={1.75} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F7F5F0] text-[#6B6459] border border-[#DDD7CC]/60">
                    {item.badge}
                  </span>
                )}
                {item.count && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#DDD7CC]/50 text-[#1A1A1A] font-mono">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Decision Inputs Quick-Control (As specified in design-concept.md Section 5 Personalization) */}
      <div className="p-4 border-t border-[#DDD7CC] bg-[#F7F5F0]/60 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[#1A1A1A] flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-[#6B6459]" /> Decision Inputs
          </span>
          <button
            onClick={onResetParams}
            title="Reset to default assumptions"
            className="text-[10px] text-[#6B6459] hover:text-[#1A1A1A] flex items-center gap-0.5 transition-colors"
          >
            <RotateCcw className="w-2.5 h-2.5" /> Reset
          </button>
        </div>

        {/* Inventory Days Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#6B6459]">Inventory Stock</span>
            <span className="font-mono-numbers font-medium text-[#1A1A1A]">{inventoryDays} days</span>
          </div>
          <input
            type="range"
            min={15}
            max={90}
            step={5}
            value={inventoryDays}
            onChange={(e) => onInventoryChange(Number(e.target.value))}
            className="w-full h-1.5 bg-[#DDD7CC] rounded-lg appearance-none cursor-pointer accent-[#1F4B43]"
          />
          <div className="flex justify-between text-[9px] text-[#6B6459]">
            <span>15d (Tight)</span>
            <span>45d (Target)</span>
            <span>90d (High)</span>
          </div>
        </div>

        {/* WACC Rate Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className="text-[#6B6459]">Working Capital (WACC)</span>
            <span className="font-mono-numbers font-medium text-[#1A1A1A]">{waccPct}% / yr</span>
          </div>
          <input
            type="range"
            min={4}
            max={20}
            step={0.5}
            value={waccPct}
            onChange={(e) => onWaccChange(Number(e.target.value))}
            className="w-full h-1.5 bg-[#DDD7CC] rounded-lg appearance-none cursor-pointer accent-[#1F4B43]"
          />
          <div className="flex justify-between text-[9px] text-[#6B6459]">
            <span>4%</span>
            <span>10% (Demo)</span>
            <span>20%</span>
          </div>
        </div>

        <div className="pt-2 border-t border-[#DDD7CC]/50 text-[10px] text-[#6B6459] leading-tight">
          Verdicts recalculate live against configured parameters.
        </div>
      </div>
    </aside>
  );
};
