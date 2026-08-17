"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar, NavTab } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { VerdictCard } from "@/components/VerdictCard";
import { ForecastChart } from "@/components/ForecastChart";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { OverviewGrid } from "@/components/OverviewGrid";
import { BacktestView } from "@/components/BacktestView";
import { SourcesView } from "@/components/SourcesView";
import { SimulatorView } from "@/components/SimulatorView";
import {
  MaterialId,
  MaterialInfo,
  ForecastData,
  RecommendationData,
  ExplanationData,
  BacktestData,
  SourcesResponse,
} from "@/lib/types";
import {
  getMaterials,
  getForecast,
  getRecommendation,
  getExplanation,
  getBacktest,
  getSources,
  refreshDataPipeline,
} from "@/lib/api";

export default function Home() {
  const [currentTab, setCurrentTab] = useState<NavTab>("overview");
  const [activeMaterial, setActiveMaterial] = useState<MaterialId>("aluminium");

  // Decision inputs state
  const [inventoryDays, setInventoryDays] = useState<number>(45);
  const [waccPct, setWaccPct] = useState<number>(10);

  // All data starts null — nothing renders until the backend responds
  const [materials, setMaterials] = useState<MaterialInfo[] | null>(null);
  const [alumForecast, setAlumForecast] = useState<ForecastData | null>(null);
  const [pvcForecast, setPvcForecast] = useState<ForecastData | null>(null);
  const [alumRec, setAlumRec] = useState<RecommendationData | null>(null);
  const [pvcRec, setPvcRec] = useState<RecommendationData | null>(null);
  const [alumExplain, setAlumExplain] = useState<ExplanationData | null>(null);
  const [pvcExplain, setPvcExplain] = useState<ExplanationData | null>(null);
  const [alumBacktest, setAlumBacktest] = useState<BacktestData | null>(null);
  const [pvcBacktest, setPvcBacktest] = useState<BacktestData | null>(null);
  const [sources, setSources] = useState<SourcesResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Initial load
  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [
        mats,
        aFc,
        pFc,
        aRec,
        pRec,
        aExp,
        pExp,
        aBt,
        pBt,
        srcs,
      ] = await Promise.all([
        getMaterials(inventoryDays, waccPct),
        getForecast("aluminium"),
        getForecast("pvc_resin"),
        getRecommendation("aluminium", inventoryDays, waccPct),
        getRecommendation("pvc_resin", inventoryDays, waccPct),
        getExplanation("aluminium"),
        getExplanation("pvc_resin"),
        getBacktest("aluminium"),
        getBacktest("pvc_resin"),
        getSources(),
      ]);

      setMaterials(mats);
      setAlumForecast(aFc);
      setPvcForecast(pFc);
      setAlumRec(aRec);
      setPvcRec(pRec);
      setAlumExplain(aExp);
      setPvcExplain(pExp);
      setAlumBacktest(aBt);
      setPvcBacktest(pBt);
      setSources(srcs);
    } catch (err: any) {
      console.error("Failed to load data from backend:", err);
      setLoadError(
        "Could not connect to the PriceGuard backend. Make sure the server is running on http://localhost:8000."
      );
    } finally {
      setIsLoading(false);
    }
  }

  // Dynamic recalculation when dial inputs change
  useEffect(() => {
    if (isLoading || loadError) return;
    let isCurrent = true;

    async function updateDecisions() {
      try {
        const [mats, aRec, pRec] = await Promise.all([
          getMaterials(inventoryDays, waccPct),
          getRecommendation("aluminium", inventoryDays, waccPct),
          getRecommendation("pvc_resin", inventoryDays, waccPct),
        ]);
        if (isCurrent) {
          setMaterials(mats);
          setAlumRec(aRec);
          setPvcRec(pRec);
        }
      } catch (err) {
        console.error("Error recalculating decisions:", err);
      }
    }

    updateDecisions();
    return () => {
      isCurrent = false;
    };
  }, [inventoryDays, waccPct]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshDataPipeline();
      const [mats, aFc, pFc, aRec, pRec, aExp, pExp] = await Promise.all([
        getMaterials(inventoryDays, waccPct),
        getForecast("aluminium"),
        getForecast("pvc_resin"),
        getRecommendation("aluminium", inventoryDays, waccPct),
        getRecommendation("pvc_resin", inventoryDays, waccPct),
        getExplanation("aluminium"),
        getExplanation("pvc_resin"),
      ]);
      setMaterials(mats);
      setAlumForecast(aFc);
      setPvcForecast(pFc);
      setAlumRec(aRec);
      setPvcRec(pRec);
      setAlumExplain(aExp);
      setPvcExplain(pExp);
      showNotification("Data pipeline refreshed with latest public series & model predictions!");
    } catch (err) {
      showNotification("Refresh failed — check that the backend is running.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleResetParams = () => {
    setInventoryDays(45);
    setWaccPct(10);
    showNotification("Parameters reset to defaults (45d inventory, 10% WACC).");
  };

  const handleSelectMaterial = (mat: MaterialId) => {
    setActiveMaterial(mat);
    setCurrentTab(mat);
  };

  const currentForecast = activeMaterial === "aluminium" ? alumForecast : pvcForecast;
  const currentRec = activeMaterial === "aluminium" ? alumRec : pvcRec;
  const currentExplain = activeMaterial === "aluminium" ? alumExplain : pvcExplain;

  // ── Full-screen loading spinner ────────────────────────────
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0]">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/logos/without text.svg"
            alt="PriceGuard"
            className="w-12 h-12 object-contain animate-pulse"
          />
          <p className="text-sm text-[#6B6459] font-medium">Loading PriceGuard…</p>
        </div>
      </div>
    );
  }

  // ── Full-screen error state ────────────────────────────────
  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0]">
        <div className="max-w-md text-center space-y-4 p-8 bg-white rounded-2xl border border-[#DDD7CC] shadow-sm">
          <img
            src="/logos/without text.svg"
            alt="PriceGuard"
            className="w-10 h-10 object-contain mx-auto opacity-40"
          />
          <h2 className="font-display font-bold text-xl text-[#1A1A1A]">Backend Unreachable</h2>
          <p className="text-xs text-[#6B6459] leading-relaxed">{loadError}</p>
          <button
            onClick={loadInitialData}
            className="px-4 py-2 bg-[#1F4B43] hover:bg-[#15342E] text-white text-xs font-semibold rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ── Main app (only renders when all data is loaded) ────────
  return (
    <div className="flex min-h-screen bg-[#F7F5F0]">
      {/* Fixed Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          if (tab === "aluminium" || tab === "pvc_resin") {
            setActiveMaterial(tab);
          }
        }}
        inventoryDays={inventoryDays}
        onInventoryChange={setInventoryDays}
        waccPct={waccPct}
        onWaccChange={setWaccPct}
        onResetParams={handleResetParams}
      />

      {/* Main Content Area */}
      <div className="ml-64 flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <Header
          activeMaterial={activeMaterial}
          onSelectMaterial={handleSelectMaterial}
          regime={currentForecast?.regime_label ?? "calm"}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Global Toast Notification */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium border border-[#DDD7CC]/40 animate-fade-in flex items-center gap-2">
            <span>{notification}</span>
          </div>
        )}

        {/* Dynamic Page Views */}
        <main className="p-8 max-w-7xl mx-auto w-full space-y-6">
          {/* View 1: Overview */}
          {currentTab === "overview" && materials && (
            <OverviewGrid
              materials={materials}
              onSelectMaterial={handleSelectMaterial}
              onOpenSimulator={() => setCurrentTab("simulator")}
            />
          )}

          {/* View 2 & 3: Material Deep-Dive */}
          {(currentTab === "aluminium" || currentTab === "pvc_resin") &&
            currentRec &&
            currentForecast &&
            currentExplain && (
              <div className="space-y-6">
                <VerdictCard
                  recommendation={currentRec}
                  materialId={activeMaterial}
                  currentPrice={currentForecast.current_price}
                  unit={currentForecast.unit}
                />
                <ForecastChart data={currentForecast} />
                <ExplanationPanel explanation={currentExplain} />
              </div>
            )}

          {/* View 4: Backtest & Accuracy */}
          {currentTab === "backtest" && alumBacktest && pvcBacktest && (
            <BacktestView
              aluminiumBacktest={alumBacktest}
              pvcBacktest={pvcBacktest}
              initialMaterial={activeMaterial}
            />
          )}

          {/* View 5: Sources & Assumptions */}
          {currentTab === "sources" && sources && <SourcesView sources={sources} />}

          {/* View 6: Sensitivity Simulator */}
          {currentTab === "simulator" && (
            <SimulatorView
              initialMaterial={activeMaterial}
              inventoryDays={inventoryDays}
              waccPct={waccPct}
              onInventoryChange={setInventoryDays}
              onWaccChange={setWaccPct}
            />
          )}
        </main>
      </div>
    </div>
  );
}
