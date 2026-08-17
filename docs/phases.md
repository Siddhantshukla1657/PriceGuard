# PriceGuard — Phases

> **Status:** Draft | **Last updated:** August 17, 2026

## Roadmap Summary
| Phase | Name | Goal | Target duration |
|---|---|---|---|
| Phase 1 | Data Foundation | Clean, unified, citable dataset for aluminium, PVC proxies, and macro indicators | ~3-4 days |
| Phase 2 | Forecast Engine | Regime-aware, quantile forecasts for both materials, validated against a naive baseline | ~4-5 days |
| Phase 3 | Decision & Explainability Layer | Forecast turned into a Buy/Wait/Hedge call with a plain-language reason | ~3 days |
| Phase 4 | Dashboard & Demo Polish | Usable web dashboard + submission-ready video walkthrough | ~2-3 days |

---

## Phase 1: Data Foundation
**Goal:** A single, clean, versioned dataset covering aluminium, PVC proxies, and all supporting macro indicators, with every data point traceable to a source.

**Scope:**
- Pull aluminium historical + monthly series from FRED (`PALUMUSDM`) and World Bank Pink Sheet as backstop.
- Pull crude oil (WTI/Brent), USD index, and freight-related indicators from FRED.
- Build the PVC proxy dataset: ethylene/naphtha/crude feedstock series from FRED, plus manually logged, individually cited PVC price points from published market commentary.
- Engineer the China aluminium capacity-cap proximity feature.
- Engineer the PVC feedstock-route split (carbide vs. ethylene) as two feature tracks.
- Store everything in a single local database (SQLite for the prototype) with a source/citation field on every row.

**Out of scope for this phase:**
- Any modeling or forecasting logic.
- Live/real-time data refresh — a manually triggered monthly pull is sufficient.

**Deliverables:**
- `data_pipeline/` scripts that pull, clean, and store all source data.
- A documented data dictionary listing every field, its source, and its update frequency.

**Dependencies:** None — this is the starting phase.

**Exit criteria:** Running the pipeline end-to-end produces a complete, queryable dataset with no missing citations, covering at least 3 years of history for aluminium and the best available history for PVC proxies.

---

## Phase 2: Forecast Engine
**Goal:** Produce monthly, probabilistic (quantile) price forecasts for aluminium and PVC for the next 3–6 months, with a regime-switching mechanism and honest backtested accuracy.

**Scope:**
- Build a regime classifier that distinguishes "structural/calm" vs. "shock/volatile" market conditions.
- Build quantile forecasting models (10th/50th/90th percentile) per material, using the Phase 1 feature set.
- Route forecasts through the appropriate regime-specific model behavior.
- Implement walk-forward backtesting against a naive baseline ("next month = this month").
- Report both forecast accuracy (MAPE) and directional accuracy.

**Out of scope for this phase:**
- Turning forecasts into a buy/wait/hedge decision (that's Phase 3).
- Dashboard UI (that's Phase 4).

**Deliverables:**
- `forecast_engine/` module with training, inference, and backtest scripts.
- A backtest report showing PriceGuard vs. naive baseline performance.

**Dependencies:** Phase 1 dataset must be complete.

**Exit criteria:** Forecast engine produces a 3–6 month quantile forecast for both materials and demonstrably beats the naive baseline on backtested data.

---

## Phase 3: Decision & Explainability Layer
**Goal:** Convert each forecast into a Buy / Wait / Hedge recommendation with a plain-language, factor-attributed explanation.

**Scope:**
- Build the decision logic that combines the quantile forecast, a configurable inventory position, and a working-capital cost assumption into a recommendation.
- Implement SHAP-style (or equivalent) feature attribution per forecast.
- Generate a plain-language explanation template that surfaces the top 2–3 contributing factors in readable form.
- Define default/demo values for inventory position and working-capital cost.

**Out of scope for this phase:**
- Any UI — this phase produces the API/logic layer only.
- Actual execution of purchase orders or hedge instruments.

**Deliverables:**
- `decision_engine/` module producing a recommendation + explanation object per material per forecast run.
- A short internal spec documenting how the Buy/Wait/Hedge thresholds are set.

**Dependencies:** Phase 2 forecast engine must be producing valid quantile outputs.

**Exit criteria:** For a given forecast, the system reliably outputs one of Buy/Wait/Hedge plus a 2–3 sentence plain-language reason, for both materials.

---

## Phase 4: Dashboard & Demo Polish
**Goal:** A usable, judge-ready web dashboard plus the supporting submission assets (PPT, video walkthrough).

**Scope:**
- Build the dashboard: material overview, forecast + confidence band view, recommendation card, explanation panel, data sources/assumptions page.
- Wire the dashboard to the Phase 2/3 outputs (via a lightweight API layer).
- Polish visuals, add loading/empty/error states.
- Produce the submission PPT and 1–3 minute video walkthrough referencing the live dashboard.

**Out of scope for this phase:**
- New modeling work — this phase is presentation and integration only.

**Deliverables:**
- Deployed (or locally runnable) dashboard.
- Final PPT deck and video walkthrough for submission.

**Dependencies:** Phases 1–3 complete and producing stable output.

**Exit criteria:** A judge can open the dashboard, understand the recommendation and its reasoning within 30 seconds, and the submission assets are ready to hand in.

---

## Future / Not Yet Scheduled
- Live ERP/procurement system integration for automatic PO triggering.
- Expansion to additional raw materials beyond aluminium and PVC.
- A specific suggested hedge ratio/instrument recommendation within the "Hedge" call, rather than a qualitative posture.
- Real-time (sub-monthly) data refresh and alerting on price-shock events.
