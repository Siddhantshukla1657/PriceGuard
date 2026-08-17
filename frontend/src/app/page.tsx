"use client";

import React, { useState, useEffect } from "react";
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
  fallbackMaterials,
  fallbackAluminiumForecast,
  fallbackPvcForecast,
  fallbackAluminiumRec,
  fallbackPvcRec,
  fallbackAluminiumExplanation,
  fallbackPvcExplanation,
  fallbackAluminiumBacktest,
  fallbackPvcBacktest,
  fallbackSources,
} from "@/lib/api";

export default function Home() {
  const [currentTab, setCurrentTab] = useState<NavTab>("overview");
  const [activeMaterial, setActiveMaterial] = useState<MaterialId>("aluminium");

  // Decision inputs state (modifiable from sidebar or simulator)
  const [inventoryDays, setInventoryDays] = useState<number>(45);
  const [waccPct, setWaccPct] = useState<number>(10);

  // App data state initialized with fast fallback data
  const [materials, setMaterials] = useState<MaterialInfo[]>(fallbackMaterials);
  const [alumForecast, setAlumForecast] = useState<ForecastData>(fallbackAluminiumForecast);
  const [pvcForecast, setPvcForecast] = useState<ForecastData>(fallbackPvcForecast);
  const [alumRec, setAlumRec] = useState<RecommendationData>(fallbackAluminiumRec);
  const [pvcRec, setPvcRec] = useState<RecommendationData>(fallbackPvcRec);
  const [alumExplain, setAlumExplain] = useState<ExplanationData>(fallbackAluminiumExplanation);
  const [pvcExplain, setPvcExplain] = useState<ExplanationData>(fallbackPvcExplanation);
  const [alumBacktest, setAlumBacktest] = useState<BacktestData>(fallbackAluminiumBacktest);
  const [pvcBacktest, setPvcBacktest] = useState<BacktestData>(fallbackPvcBacktest);
  const [sources, setSources] = useState<SourcesResponse>(fallbackSources);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Load live data from API on mount
  useEffect(() => {
    async function loadData() {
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
          getMaterials(),
          getForecast("aluminium"),
          getForecast("pvc_resin"),
          getRecommendation("aluminium"),
          getRecommendation("pvc_resin"),
          getExplanation("aluminium", "aluminium"),
          getExplanation("pvc_resin", "pvc_resin"),
          getBacktest("aluminium"),
          getBacktest("pvc_resin"),
          getSources(),
        ]);

        if (mats) setMaterials(mats);
        if (aFc) setAlumForecast(aFc);
        if (pFc) setPvcForecast(pFc);
        if (aRec) setAlumRec(aRec);
        if (pRec) setPvcRec(pRec);
        if (aExp) setAlumExplain(aExp);
        if (pExp) setPvcExplain(pExp);
        if (aBt) setAlumBacktest(aBt);
        if (pBt) setPvcBacktest(pBt);
        if (srcs) setSources(srcs);
      } catch (err) {
        console.warn("Using fallback local dataset", err);
      }
    }

    loadData();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshDataPipeline();
      // Reload forecast & recommendations
      const [aFc, pFc, aRec, pRec, aExp, pExp] = await Promise.all([
        getForecast("aluminium"),
        getForecast("pvc_resin"),
        getRecommendation("aluminium"),
        getRecommendation("pvc_resin"),
        getExplanation("aluminium", "aluminium"),
        getExplanation("pvc_resin", "pvc_resin"),
      ]);
      setAlumForecast(aFc);
      setPvcForecast(pFc);
      setAlumRec(aRec);
      setPvcRec(pRec);
      setAlumExplain(aExp);
      setPvcExplain(pExp);
      showNotification("Data pipeline refreshed with latest public series & model predictions!");
    } catch (err) {
      showNotification("Pipeline refreshed using cached data backstop.");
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
    showNotification("Parameters reset to default assumptions (45d inventory, 10% WACC).");
  };

  const handleSelectMaterial = (mat: MaterialId) => {
    setActiveMaterial(mat);
    setCurrentTab(mat);
  };

  // Active view determination
  const currentForecast = activeMaterial === "aluminium" ? alumForecast : pvcForecast;
  const currentRec = activeMaterial === "aluminium" ? alumRec : pvcRec;
  const currentExplain = activeMaterial === "aluminium" ? alumExplain : pvcExplain;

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

      {/* Main Content Area (offset by 256px sidebar) */}
      <div className="ml-64 flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <Header
          activeMaterial={activeMaterial}
          onSelectMaterial={handleSelectMaterial}
          regime={currentForecast.regime_label}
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
          {currentTab === "overview" && (
            <OverviewGrid
              materials={materials}
              onSelectMaterial={handleSelectMaterial}
              onOpenSimulator={() => setCurrentTab("simulator")}
            />
          )}

          {/* View 2 & 3: Material Deep-Dive (Aluminium or PVC Resin) */}
          {(currentTab === "aluminium" || currentTab === "pvc_resin") && (
            <div className="space-y-6">
              {/* Top: Hero Verdict Card */}
              <VerdictCard
                recommendation={currentRec}
                materialId={activeMaterial}
                currentPrice={currentForecast.current_price}
                unit={currentForecast.unit}
              />

              {/* Middle: 6-Month Quantile Forecast Chart */}
              <ForecastChart data={currentForecast} />

              {/* Bottom: "Why this call?" Factor Attribution Panel */}
              <ExplanationPanel explanation={currentExplain} />
            </div>
          )}

          {/* View 4: Backtest & Accuracy */}
          {currentTab === "backtest" && (
            <BacktestView
              aluminiumBacktest={alumBacktest}
              pvcBacktest={pvcBacktest}
              initialMaterial={activeMaterial}
            />
          )}

          {/* View 5: Sources & Assumptions */}
          {currentTab === "sources" && <SourcesView sources={sources} />}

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
