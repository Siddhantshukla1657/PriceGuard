# PriceGuard — Product Requirements Document

> **Status:** Draft | **Last updated:** August 17, 2026 | **Owner:** Siddhant Shukla

## 1. Overview
PriceGuard is an AI-powered raw material buying advisor for ACG's Films & Foils business, built for the "Smart Buy — AI-based Raw Material Price Prediction" problem statement. Instead of only forecasting aluminium and PVC resin prices, it converts those forecasts into a direct procurement recommendation — Buy Now, Wait, or Hedge — with a plain-language reason and a confidence range, so a procurement team can act on it without needing to interpret a model themselves.

## 2. Problem Statement
Aluminium and PVC resin together make up roughly 70% of manufacturing cost for ACG's Films & Foils business. Today, the buying decision (when to buy, how much, at what price) is manual and subjective: demand forecasts are built at a macro level from past sales without factoring in dynamic market conditions, and there is no forward-looking, data-driven view of where prices are heading. This drives higher raw material spend, more inventory days, and higher working capital requirements. The gap isn't just "we don't have a forecast" — it's "even with a forecast, someone still has to manually translate a price curve into a purchasing action."

## 3. Goals
- Give procurement a monthly price forecast for aluminium and PVC resin for the next 3–6 months, with honest accuracy reporting (not just a model that looks good on paper).
- Translate that forecast directly into an actionable Buy / Wait / Hedge recommendation, closing the gap between "here's a number" and "here's what to do."
- Make every recommendation explainable in plain language, so a non-technical procurement lead can trust and act on it.
- Demonstrate measurable improvement over a naive forecasting baseline ("next month = this month") on both forecast accuracy and directional accuracy.

## 4. Non-Goals
- PriceGuard does not execute purchase orders or integrate with ACG's actual ERP/procurement system in this version — it produces a recommendation, a human still acts on it.
- It does not attempt to forecast every raw material ACG uses — scope is limited to aluminium and PVC resin, per the problem statement.
- It does not provide legally binding financial or trading advice — output is a decision-support signal, not a guarantee.
- It does not build a full enterprise-grade data pipeline with paid data vendors — all inputs are from free/public sources, consistent with the hackathon brief.

## 5. Target Users / Personas
| Persona | Description | Primary need |
|---|---|---|
| Procurement / Sourcing Manager | Owns the buy decision for aluminium and PVC resin at ACG Films & Foils | A clear, trustworthy signal on when/how much to buy, without needing to interpret raw model output |
| Category / Supply Chain Analyst | Supports the procurement manager with market analysis | Ability to drill into *why* a recommendation was made, and see forecast accuracy history |
| Hackathon Judges (secondary) | Evaluating the submission | A demo that's clearly more than a forecasting model — a usable decision tool with credible, cited reasoning |

## 6. User Stories
- As a procurement manager, I want to see a clear Buy/Wait/Hedge recommendation for each material, so that I don't have to interpret a raw price chart myself.
- As a procurement manager, I want to see *why* the model made a recommendation, so that I can trust it enough to act on it.
- As a category analyst, I want to see the forecast's confidence range, so that I understand the risk of being wrong, not just the expected outcome.
- As a category analyst, I want to see how accurate past forecasts were compared to a naive baseline, so that I can judge whether the model is actually adding value.
- As a hackathon judge, I want to see the data sources and assumptions clearly cited, so that I can trust the analysis is grounded in real, verifiable information.

## 7. Requirements

### 7.1 Functional Requirements
1. The system must produce a monthly price forecast for aluminium and PVC resin for the next 3–6 months.
2. The system must express each forecast as a probabilistic range (e.g. 10th/50th/90th percentile), not a single point value.
3. The system must classify the current market as "structural/calm" or "shock/volatile" regime, and apply a different forecasting behavior for each.
4. The system must decompose PVC inputs by production route (carbide-based vs. ethylene-based) as distinct feature tracks.
5. The system must compute a China aluminium capacity-cap proximity indicator as an engineered feature.
6. The system must generate a Buy / Wait / Hedge recommendation per material, derived from the forecast, a configurable inventory position, and a working-capital cost assumption.
7. The system must generate a plain-language explanation for each recommendation, naming the top contributing factors.
8. The system must backtest all forecasts using walk-forward validation, and report both forecast accuracy (e.g. MAPE) and directional accuracy against a naive baseline.
9. The system must log and display every data source and assumption used, with citations.
10. The system must present all of the above through a web dashboard usable by a non-technical procurement user.

### 7.2 Non-Functional Requirements
- **Data freshness:** monthly refresh cycle is sufficient (matches the monthly forecast cadence); no real-time streaming requirement.
- **Explainability:** every model output must have a corresponding human-readable explanation — no silent black-box recommendations.
- **Transparency:** all data sources must be free/public and individually citable, per the hackathon's public-data requirement.
- **Usability:** dashboard must be understandable by someone with no data science background.
- **Portability:** the whole system should be demoable from a laptop / low-cost free-tier hosting, since this is a hackathon prototype, not a production deployment.

## 8. Success Metrics
| Metric | Target | Timeframe |
|---|---|---|
| Forecast accuracy (MAPE) vs. naive baseline | Beat naive baseline by a measurable margin on backtest | By final submission |
| Directional accuracy | > 60% correct up/down calls on backtest | By final submission |
| Recommendation explainability | 100% of recommendations carry a plain-language reason | Always (functional requirement) |
| Judge/demo clarity | Judges can articulate "what does this app do" within 30 seconds of seeing the dashboard | Demo day |

## 9. Constraints & Assumptions
- **Constraint:** Hackathon timeline — build must be achievable by a small student team within the submission window.
- **Constraint:** Public data only — no paid commodity data vendor (e.g. LME direct feed, Metals-API paid tier).
- **Assumption:** PVC resin has no clean free real-time API; the model will use crude oil/ethylene/naphtha as feedstock proxies plus manually logged published price points, each individually cited.
- **Assumption:** Inventory position and working-capital cost inputs (needed for the decision layer) will be represented as configurable, reasonable assumptions rather than pulled from ACG's real internal systems, since that data isn't available to the team.
- **Assumption:** "Hedge" recommendations describe a risk-management posture (e.g. partial forward buy) rather than an actual financial hedging instrument execution.

## 10. Dependencies
- FRED (Federal Reserve Economic Data) API — free, for aluminium price series, crude oil, USD index, and macro indicators.
- World Bank Commodity Markets (Pink Sheet) — free monthly download, aluminium historical backstop.
- Public PVC market commentary sources (e.g. published price-trend articles) — for manually logged PVC reference points, individually cited.
- A currency exchange API (e.g. Frankfurter/exchangerate.host) — free, for currency-adjustment features.

## 11. Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| No clean free PVC data source | High | Medium | Use feedstock proxies (crude/ethylene) + manually logged, cited published price points as ground truth |
| Model overfits to a short historical window | Medium | Medium | Walk-forward validation against naive baseline; keep model complexity proportional to available data |
| Judges perceive this as "just another forecasting model" | Medium | High | Lead every presentation moment with the Buy/Wait/Hedge decision layer, not the raw forecast |
| Free API rate limits interrupt the demo | Low | Medium | Cache pulled data locally; don't depend on live calls during the live demo |

## 12. Open Questions
- [ ] What inventory and working-capital assumptions should the decision layer default to for the demo (need placeholder values agreed with the team)?
- [ ] Should the "Hedge" recommendation include a specific suggested hedge ratio, or stay qualitative for this version?
- [ ] How many months of historical data are realistically available for PVC given the lack of a direct API — does this constrain model choice?
