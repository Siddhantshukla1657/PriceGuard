# PriceGuard — Todo

> **Last updated:** August 17, 2026. Check items off as they're completed; keep this file in sync with actual progress.

## Phase 1: Data Foundation
- [ ] Set up FRED API access and pull aluminium series (`PALUMUSDM`)
- [ ] Pull crude oil (WTI/Brent) and USD index series from FRED
- [ ] Download World Bank Commodity Markets (Pink Sheet) as aluminium backstop
- [ ] Set up free FX API (e.g. Frankfurter/exchangerate.host) for currency data
- [ ] Build the manually curated PVC reference price file, with each entry individually cited
- [ ] Design and create the SQLite schema (`raw_observations`, `macro_indicators`)
- [ ] Write the data pipeline script to pull, clean, normalize, and store all sources
- [ ] Add source/citation field validation so no row is stored without a citation
- [ ] Build the China aluminium capacity-cap proximity feature
  - [ ] Source Chinese aluminium output figures from public reports
  - [ ] Compute distance-to-45Mt-cap and trend over time
- [ ] Build the PVC feedstock-route split feature
  - [ ] Tag PVC reference points by likely production route (carbide vs. ethylene)
  - [ ] Build carbide-route track (coal/electricity proxy)
  - [ ] Build ethylene-route track (crude/naphtha/ethylene proxy)
- [ ] Write the data dictionary documenting every field, source, and update frequency
- [ ] Run the pipeline end-to-end and verify at least 3 years of aluminium history and best-available PVC history

## Phase 2: Forecast Engine
- [ ] Design the regime classification logic (calm vs. shock)
  - [ ] Define volatility thresholds
  - [ ] Flag known historical shock periods (e.g. 2026 Hormuz-linked disruption) for validation
- [ ] Implement the regime classifier (rule-based + logistic regression)
- [ ] Select and implement the quantile regression model (gradient-boosted quantile regression via lightgbm)
- [ ] Train separate models per material (aluminium, PVC) using engineered features
- [ ] Wire regime label into model behavior (regime-specific forecasting)
- [ ] Implement walk-forward backtesting logic
- [ ] Implement naive baseline ("next month = this month") for comparison
- [ ] Compute and report MAPE and directional accuracy for both PriceGuard and baseline
- [ ] Document backtest results in a short internal report
- [ ] Verify forecast engine produces valid p10/p50/p90 output for both materials

## Phase 3: Decision & Explainability Layer
- [ ] Define default/demo values for inventory position and working-capital cost
- [ ] Design the Buy/Wait/Hedge decision thresholds (trend direction + confidence spread + regime)
- [ ] Implement the decision engine logic
- [ ] Write the internal spec documenting how thresholds are set
- [ ] Integrate SHAP for per-forecast feature attribution
- [ ] Cache SHAP computation at forecast-generation time (not on-demand)
- [ ] Build the plain-language explanation template
- [ ] Map top attributed factors into readable explanation sentences
- [ ] Handle the ambiguous/low-confidence explanation fallback case
- [ ] Test decision engine output end-to-end for both materials

## Phase 4: Dashboard & Demo Polish
- [ ] Scaffold FastAPI backend with all defined endpoints
- [ ] Implement `/api/materials`, `/api/forecast/{material}`, `/api/recommendation/{material}`
- [ ] Implement `/api/explain/{recommendation_id}`, `/api/backtest/{material}`, `/api/sources`
- [ ] Implement token-protected `/api/data/refresh`
- [ ] Scaffold Next.js + Tailwind frontend project
- [ ] Build Dashboard Home (material overview cards)
- [ ] Build Material Detail View (forecast chart with confidence band, regime indicator, recommendation card)
- [ ] Build Explanation Panel
- [ ] Build Backtest / Accuracy View
- [ ] Build Data Sources & Assumptions Page
- [ ] Implement empty/loading/error states across all screens
- [ ] Apply style guide (colors, typography, spacing) from design.md
- [ ] Accessibility pass (contrast check, screen-reader chart summaries, icon+label on badges)
- [ ] Deploy frontend (Vercel) and backend (Render or local-for-demo)
- [ ] Run full pipeline once before demo and cache results locally
- [ ] Build the submission PPT deck (3–8 slides, per brief format)
- [ ] Record the 1–3 minute video walkthrough of the live dashboard
- [ ] Final citation check across all slides and the Data Sources page

## Backlog / Unscheduled
- [ ] Explore a specific suggested hedge ratio for the "Hedge" recommendation
- [ ] Evaluate feasibility of live ERP integration as a future extension to mention in the pitch
- [ ] Investigate whether additional raw materials could be added post-hackathon
