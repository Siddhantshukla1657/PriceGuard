# PriceGuard — Feature List

> **Status:** Draft | **Last updated:** August 17, 2026

## Feature Summary
| # | Feature | Category | Phase | Priority | Status |
|---|---|---|---|---|---|
| 1 | Public Data Ingestion Pipeline | Data | Phase 1 | Must-have | Planned |
| 2 | China Capacity-Cap Proximity Indicator | Data/Feature Engineering | Phase 1 | Must-have | Planned |
| 3 | PVC Feedstock-Route Split | Data/Feature Engineering | Phase 1 | Must-have | Planned |
| 4 | Regime Classifier (Calm vs. Shock) | Forecasting | Phase 2 | Must-have | Planned |
| 5 | Quantile Price Forecast | Forecasting | Phase 2 | Must-have | Planned |
| 6 | Walk-Forward Backtest vs. Naive Baseline | Forecasting | Phase 2 | Must-have | Planned |
| 7 | Buy / Wait / Hedge Decision Engine | Decision | Phase 3 | Must-have | Planned |
| 8 | Plain-Language Explanation Generator | Explainability | Phase 3 | Must-have | Planned |
| 9 | Factor Attribution (SHAP) | Explainability | Phase 3 | Should-have | Planned |
| 10 | Dashboard Home (Material Overview) | UI | Phase 4 | Must-have | Planned |
| 11 | Material Detail View (Forecast + Recommendation) | UI | Phase 4 | Must-have | Planned |
| 12 | Explanation Panel | UI | Phase 4 | Must-have | Planned |
| 13 | Backtest / Accuracy View | UI | Phase 4 | Should-have | Planned |
| 14 | Data Sources & Assumptions Page | UI | Phase 4 | Must-have | Planned |
| 15 | Manual Data Refresh Trigger | Data/Ops | Phase 4 | Should-have | Planned |
| 16 | Configurable Hedge Ratio Suggestion | Decision | Future | Nice-to-have | Planned |

*Priority: Must-have / Should-have / Nice-to-have. Status: Planned / In progress / Done.*

---

## 1. Public Data Ingestion Pipeline
**Category:** Data
**Phase:** Phase 1
**Priority:** Must-have

**What it does:**
Pulls and stores aluminium, PVC-proxy, and macro-indicator data from free public sources into a single unified database.

**User story:**
As a category analyst, I want the underlying data to be pulled from public, verifiable sources, so that I can trust the model isn't relying on hidden or paid data.

**How it works:**
1. Trigger: manual run (or scheduled cron) of the pipeline script.
2. Logic: calls the FRED API for aluminium/crude/USD-index series, downloads the World Bank Pink Sheet as a backstop, pulls currency rates from a free FX API, and loads the manually curated, cited PVC reference file. Each row is normalized to a common schema and tagged with its source and citation URL.
3. Result: a populated `raw_observations` table ready for feature engineering.

**Inputs:** FRED API responses, World Bank CSV, FX API responses, manual PVC CSV.

**Outputs:** Rows in `raw_observations`, each with source + citation.

**Edge cases & error handling:**
- Edge case: an API is temporarily unavailable → pipeline logs the failure and continues with other sources rather than failing entirely.
- Error case: a pulled value is a clear outlier (e.g. data entry error) → flagged for review rather than silently included in training data.

**Dependencies:** None.

---

## 2. China Capacity-Cap Proximity Indicator
**Category:** Data/Feature Engineering
**Phase:** Phase 1
**Priority:** Must-have

**What it does:**
Computes how close China's reported aluminium output is to its self-imposed 45-million-tonne annual capacity cap, as a leading structural indicator.

**User story:**
As a category analyst, I want the model to account for China's production ceiling, so that the forecast reflects the single biggest structural driver of aluminium prices right now.

**How it works:**
1. Trigger: runs as part of the Phase 1 feature engineering step, after raw data ingestion.
2. Logic: takes reported/estimated Chinese aluminium output figures (from public sources) and computes distance-to-cap as a percentage; tracks trend of this distance over recent periods.
3. Result: a `capacity_cap_proximity` feature stored per period, available to the forecast engine.

**Inputs:** Chinese aluminium output figures from public commentary/reports.

**Outputs:** `capacity_cap_proximity` feature column.

**Edge cases & error handling:**
- Edge case: exact monthly Chinese output figures aren't publicly available for a given month → interpolate from the most recent known figure and flag as an estimate in the assumptions log.

**Dependencies:** Feature 1 (Public Data Ingestion Pipeline).

---

## 3. PVC Feedstock-Route Split
**Category:** Data/Feature Engineering
**Phase:** Phase 1
**Priority:** Must-have

**What it does:**
Splits PVC price drivers into two separate tracks — carbide-route (China, coal/electricity-linked) and ethylene-route (Western, oil/gas-linked) — instead of treating PVC as one undifferentiated series.

**User story:**
As a category analyst, I want the model to reflect that PVC pricing depends on which production route dominates supply, so that the forecast captures real market structure rather than an oversimplified average.

**How it works:**
1. Trigger: runs during Phase 1 feature engineering.
2. Logic: tags each PVC reference price point with its likely production route based on region/source, and builds two parallel feature tracks (coal/electricity cost proxy for carbide-route, crude/naphtha/ethylene proxy for ethylene-route).
3. Result: two `pvc_carbide_track` and `pvc_ethylene_track` feature sets available to the forecast engine.

**Inputs:** PVC reference price points (Feature 1), crude/ethylene/naphtha series, coal/electricity cost proxies.

**Outputs:** Two parallel PVC feature tracks.

**Edge cases & error handling:**
- Edge case: a source doesn't specify production route → default to a blended/unknown tag and note it as an assumption rather than guessing.

**Dependencies:** Feature 1.

---

## 4. Regime Classifier (Calm vs. Shock)
**Category:** Forecasting
**Phase:** Phase 2
**Priority:** Must-have

**What it does:**
Classifies each period as "calm/structural" or "shock/volatile," so the forecast engine can apply different behavior depending on market conditions.

**User story:**
As a category analyst, I want the model to recognize when the market is in a geopolitical-shock state versus a normal structural-drift state, so that forecasts aren't smoothed over in a way that misses real volatility.

**How it works:**
1. Trigger: runs before each forecast generation.
2. Logic: uses recent price volatility plus flagged event indicators (e.g. known supply-disruption periods) to classify the current regime via a rule-based + logistic regression approach.
3. Result: a `regime_label` ("calm" or "shock") attached to the current period, passed to the Forecast Engine.

**Inputs:** Recent price history, engineered features (1–3), flagged event periods.

**Outputs:** `regime_label` per period.

**Edge cases & error handling:**
- Edge case: ambiguous regime signal (borderline volatility) → default to the more conservative "shock" classification, since wider confidence bands under uncertainty are safer than false precision.

**Dependencies:** Features 1–3.

---

## 5. Quantile Price Forecast
**Category:** Forecasting
**Phase:** Phase 2
**Priority:** Must-have

**What it does:**
Produces a 3–6 month monthly price forecast for each material as a probabilistic range (10th/50th/90th percentile), not a single point value.

**User story:**
As a procurement manager, I want to see a price range with confidence levels, so that I understand the risk of the forecast being wrong, not just a single guess.

**How it works:**
1. Trigger: scheduled/manual forecast run, after regime classification.
2. Logic: trains/applies a quantile regression model (e.g. gradient-boosted quantile regression) per material, using the regime label and engineered features as inputs; regime-specific model behavior is applied per Feature 4.
3. Result: a `forecasts` table row per material per forecast month, with p10/p50/p90 values.

**Inputs:** Engineered features, regime label, historical price data.

**Outputs:** Quantile forecast records (p10/p50/p90) per material per month.

**Edge cases & error handling:**
- Edge case: insufficient historical data for a reliable forecast (particularly PVC) → widen the confidence band accordingly and flag the forecast as lower-confidence in the UI.

**Dependencies:** Features 1–4.

---

## 6. Walk-Forward Backtest vs. Naive Baseline
**Category:** Forecasting
**Phase:** Phase 2
**Priority:** Must-have

**What it does:**
Validates the forecast model honestly using walk-forward (out-of-sample) testing, and reports accuracy against a naive "next month = this month" baseline.

**User story:**
As a hackathon judge, I want to see the model's real accuracy compared to a trivial baseline, so that I can judge whether it's adding genuine value.

**How it works:**
1. Trigger: run after model training, as part of the Phase 2 evaluation step.
2. Logic: iteratively trains on data up to time T and forecasts T+1...T+N, rolling forward through the historical dataset; computes MAPE and directional accuracy for both PriceGuard and the naive baseline at each step.
3. Result: a backtest report (numeric + chart-ready) showing PriceGuard vs. naive performance over time.

**Inputs:** Full historical dataset, trained forecast model.

**Outputs:** Backtest accuracy report, stored for the Backtest/Accuracy UI view.

**Edge cases & error handling:**
- Edge case: backtest window is short due to limited PVC history → clearly label the backtest period length in the report rather than implying a longer validation window than actually exists.

**Dependencies:** Feature 5.

---

## 7. Buy / Wait / Hedge Decision Engine
**Category:** Decision
**Phase:** Phase 3
**Priority:** Must-have

**What it does:**
Converts a material's quantile forecast, combined with an inventory position and working-capital cost assumption, into a single Buy/Wait/Hedge recommendation.

**User story:**
As a procurement manager, I want a direct recommendation rather than just a price chart, so that I know what action to take without interpreting the data myself.

**How it works:**
1. Trigger: runs whenever a new forecast is generated for a material.
2. Logic: compares the forecast trend (p50 direction) and confidence spread (p90-p10 width) against configured inventory position and working-capital cost thresholds; if price trend is upward and confidence is high → Buy; if trend is flat/uncertain → Wait; if volatility (regime = shock) is high with meaningful downside risk → Hedge.
3. Result: a `recommendations` record with an `action` field, linked to the source forecast.

**Inputs:** Quantile forecast (Feature 5), regime label (Feature 4), configured inventory position and working-capital cost.

**Outputs:** Recommendation record (Buy/Wait/Hedge) per material.

**Edge cases & error handling:**
- Edge case: forecast confidence band is very wide (low model confidence) → default toward "Wait" rather than a confident directional call, and surface the low-confidence reason in the explanation.

**Dependencies:** Feature 5, Feature 4.

---

## 8. Plain-Language Explanation Generator
**Category:** Explainability
**Phase:** Phase 3
**Priority:** Must-have

**What it does:**
Generates a short, human-readable explanation for each recommendation, naming the top contributing factors.

**User story:**
As a procurement manager, I want to understand *why* a recommendation was made in plain language, so that I can trust and defend the decision to others.

**How it works:**
1. Trigger: runs immediately after a recommendation is generated.
2. Logic: takes the top factor-attribution results (Feature 9) and maps them to a plain-language sentence template (e.g. "China is near its production cap, which historically supports higher prices").
3. Result: an `explanations` record with `plain_language_text` linked to the recommendation.

**Inputs:** Factor attribution output (Feature 9), recommendation record.

**Outputs:** Plain-language explanation text.

**Edge cases & error handling:**
- Edge case: attribution results are ambiguous or evenly split across many factors → fall back to a more general explanation ("multiple moderate factors, no single dominant driver") rather than forcing a misleadingly confident narrative.

**Dependencies:** Feature 7, Feature 9.

---

## 9. Factor Attribution (SHAP)
**Category:** Explainability
**Phase:** Phase 3
**Priority:** Should-have

**What it does:**
Computes per-forecast feature attribution (which inputs drove this specific forecast, and by how much) using SHAP or an equivalent method.

**User story:**
As a category analyst, I want to see which specific factors drove a given forecast, so that I can sanity-check the model's reasoning against my own market knowledge.

**How it works:**
1. Trigger: runs as part of forecast generation, alongside the quantile forecast itself.
2. Logic: applies SHAP value computation to the trained quantile model for the current input row, ranks features by absolute contribution.
3. Result: a ranked list of top contributing features with their attribution weights, passed to the Explanation Generator.

**Inputs:** Trained forecast model, current feature row.

**Outputs:** Ranked factor attribution list.

**Edge cases & error handling:**
- Edge case: SHAP computation is too slow for the demo's live-refresh moment → precompute and cache attribution at forecast-generation time rather than on-demand at page load.

**Dependencies:** Feature 5.

---

## 10. Dashboard Home (Material Overview)
**Category:** UI
**Phase:** Phase 4
**Priority:** Must-have

**What it does:**
Landing page showing both materials at a glance, each with current price, recommendation badge, and a mini price trend.

**User story:**
As a procurement manager, I want to see both materials' status at a glance when I open the app, so that I don't need to dig into each one to get the headline.

**How it works:**
1. Trigger: user opens the dashboard.
2. Logic: fetches `/api/materials`, `/api/recommendation/{material}` for both materials.
3. Result: two material cards rendered with recommendation badge, current price, and sparkline.

**Inputs:** API responses from backend.

**Outputs:** Rendered dashboard home view.

**Edge cases & error handling:**
- Edge case: backend unreachable → show last cached state with a clear "offline/stale" indicator rather than a blank screen.

**Dependencies:** Feature 7 (via API).

---

## 11. Material Detail View (Forecast + Recommendation)
**Category:** UI
**Phase:** Phase 4
**Priority:** Must-have

**What it does:**
Deep-dive view for one material: forecast chart with confidence band, regime indicator, and full recommendation card.

**User story:**
As a procurement manager, I want to drill into a specific material's forecast, so that I can see the full picture behind the headline recommendation.

**How it works:**
1. Trigger: user clicks a material card from the dashboard home.
2. Logic: fetches `/api/forecast/{material}` and `/api/recommendation/{material}`; renders chart with shaded p10-p90 band and p50 line.
3. Result: full material detail page.

**Inputs:** API responses.

**Outputs:** Rendered chart and recommendation card.

**Edge cases & error handling:**
- Edge case: PVC forecast has a notably wider band due to thinner data → visually reflect this rather than normalizing the chart scale in a way that hides it.

**Dependencies:** Feature 5, Feature 7.

---

## 12. Explanation Panel
**Category:** UI
**Phase:** Phase 4
**Priority:** Must-have

**What it does:**
Shows the plain-language explanation and factor breakdown for the current recommendation.

**User story:**
As a procurement manager, I want to open an explanation panel from the recommendation, so that I can see the reasoning without leaving the material view.

**How it works:**
1. Trigger: user clicks "Why this recommendation?" on the Material Detail View.
2. Logic: fetches `/api/explain/{recommendation_id}`.
3. Result: panel renders plain-language text, factor weight bars, and citation links.

**Inputs:** API response from `/api/explain`.

**Outputs:** Rendered explanation panel.

**Edge cases & error handling:**
- Edge case: explanation generation failed for this recommendation → panel shows a clear unavailable message with a retry option, rather than blocking the whole page.

**Dependencies:** Feature 8.

---

## 13. Backtest / Accuracy View
**Category:** UI
**Phase:** Phase 4
**Priority:** Should-have

**What it does:**
Shows PriceGuard's historical forecast accuracy against the naive baseline.

**User story:**
As a hackathon judge, I want to see proof the model beats a trivial baseline, so that I can evaluate its real value rather than taking it on faith.

**How it works:**
1. Trigger: user navigates to the Backtest view.
2. Logic: fetches `/api/backtest/{material}`.
3. Result: renders a comparison chart (PriceGuard MAPE/directional accuracy vs. naive baseline) over the backtest window.

**Inputs:** API response.

**Outputs:** Rendered backtest comparison.

**Edge cases & error handling:**
- Edge case: backtest window differs significantly between aluminium and PVC due to data availability → labeled explicitly on the chart, not hidden.

**Dependencies:** Feature 6.

---

## 14. Data Sources & Assumptions Page
**Category:** UI
**Phase:** Phase 4
**Priority:** Must-have

**What it does:**
Lists every data source used and every assumption made in the decision layer, for full transparency.

**User story:**
As a hackathon judge, I want to verify every input is a legitimate public source, so that I can trust the submission is grounded in real data.

**How it works:**
1. Trigger: user navigates to the Data Sources page.
2. Logic: fetches `/api/sources`, plus a static list of stated assumptions (inventory position, working-capital cost defaults, etc.) from the PRD.
3. Result: rendered table of sources and assumptions list.

**Inputs:** API response, static assumptions content.

**Outputs:** Rendered sources/assumptions page.

**Edge cases & error handling:**
- None significant — this is a static/informational view.

**Dependencies:** Feature 1.

---

## 15. Manual Data Refresh Trigger
**Category:** Data/Ops
**Phase:** Phase 4
**Priority:** Should-have

**What it does:**
Allows a token-authenticated trigger of the data pipeline refresh, for demo/admin use.

**User story:**
As the team running the demo, I want to manually refresh the data before presenting, so that the forecast reflects the most current available data.

**How it works:**
1. Trigger: authenticated `POST /api/data/refresh` call.
2. Logic: re-runs the Phase 1 ingestion pipeline and Phase 2 forecast generation.
3. Result: updated data and forecasts available to the dashboard.

**Inputs:** Admin token, existing pipeline logic.

**Outputs:** Refreshed data and forecasts.

**Edge cases & error handling:**
- Edge case: an upstream API is rate-limited or down during refresh → pipeline falls back to last-known-good cached data and clearly logs which source failed.

**Dependencies:** Feature 1.

---

## Deferred / Future Features
- **Configurable Hedge Ratio Suggestion** — a specific suggested hedge percentage/instrument rather than a qualitative "Hedge" posture; deferred because it requires financial-instrument assumptions beyond the scope of a hackathon prototype.
- **Live ERP/procurement system integration** — deferred as explicitly out of scope per the PRD non-goals.
- **Additional raw materials beyond aluminium and PVC** — deferred to keep scope matched to the problem statement.
- **Real-time/sub-monthly data refresh and shock alerting** — deferred since the forecast cadence itself is monthly; not needed for the current use case.
