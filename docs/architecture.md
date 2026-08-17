# PriceGuard — Architecture

> **Status:** Draft | **Last updated:** August 17, 2026

## 1. System Overview
PriceGuard is a small, self-contained data-to-decision pipeline: a data layer pulls public commodity and macro indicators, a forecasting layer turns those into regime-aware quantile price forecasts, a decision layer converts forecasts into a Buy/Wait/Hedge recommendation with an explanation, and a dashboard presents all of it to a procurement user. Everything runs on free-tier infrastructure and public data sources, consistent with the hackathon's constraints — there's no dependency on paid commodity data vendors or enterprise systems.

## 2. Architecture Diagram
```mermaid
graph TD
    subgraph Data Layer
        FRED[FRED API] --> Pipeline[Data Pipeline]
        WB[World Bank Pink Sheet] --> Pipeline
        FX[Exchange Rate API] --> Pipeline
        Manual[Manually Logged PVC Prices - cited] --> Pipeline
        Pipeline --> DB[(SQLite / Postgres)]
    end

    subgraph Modeling Layer
        DB --> FeatureEng[Feature Engineering<br/>capacity-cap indicator, PVC route split]
        FeatureEng --> Regime[Regime Classifier]
        Regime --> Forecast[Quantile Forecast Models]
        Forecast --> Backtest[Walk-Forward Backtest]
    end

    subgraph Decision Layer
        Forecast --> Decision[Decision Engine<br/>Buy / Wait / Hedge]
        Decision --> Explain[Explainability<br/>SHAP-style attribution]
    end

    subgraph Presentation Layer
        Decision --> API[FastAPI Backend]
        Explain --> API
        Backtest --> API
        API --> Web[Next.js Dashboard]
    end
```

## 3. Tech Stack
| Layer | Technology | Rationale |
|---|---|---|
| Data pipeline | Python (`requests`, `pandas`) | Simple, well-supported for pulling and cleaning public API/CSV data |
| Storage | SQLite (prototype) → Postgres if scaled | SQLite needs zero setup for a hackathon demo; schema is portable to Postgres later |
| Forecasting | `statsmodels` / `scikit-learn` + `lightgbm` (quantile regression) | Lightweight, interpretable, doesn't require large training data — appropriate given limited PVC history |
| Regime classification | Simple rule-based + logistic regression classifier | Keeps it explainable; avoids overengineering for the data volume available |
| Explainability | `shap` | Standard, well-documented library for per-prediction feature attribution |
| Backend API | FastAPI (Python) | Matches the modeling stack (same language), fast to stand up, auto-generated docs |
| Frontend | Next.js + Tailwind CSS + Recharts | Fast to build a clean dashboard with charts and confidence bands; free-tier deployable (Vercel) |
| Hosting | Vercel (frontend) + Render or local (backend) | Free tiers sufficient for a demo-scale hackathon deployment |
| Scheduling | Simple cron / manual trigger script | Monthly refresh cadence doesn't need a heavyweight orchestrator like Airflow |

## 4. Component Breakdown

### 4.1 Data Pipeline
- **Responsibility:** Pull, clean, and store aluminium, PVC-proxy, and macro data from public sources; attach a citation to every stored data point.
- **Interfaces:** Scheduled/manual run producing rows in the `raw_observations` and `macro_indicators` tables.
- **Depends on:** FRED API, World Bank Pink Sheet download, exchange-rate API, manually curated PVC reference file.

### 4.2 Feature Engineering
- **Responsibility:** Derive the engineered features — China capacity-cap proximity, PVC feedstock-route split, freight/logistics risk flags — from raw data.
- **Interfaces:** Reads from `raw_observations`, writes to `features` table.
- **Depends on:** Data Pipeline output.

### 4.3 Regime Classifier
- **Responsibility:** Label each period as "calm/structural" or "shock/volatile" based on volatility and event/news-driven signals.
- **Interfaces:** Reads `features`, writes a `regime` label per period.
- **Depends on:** Feature Engineering output.

### 4.4 Forecast Engine
- **Responsibility:** Produce 3–6 month quantile (10th/50th/90th) price forecasts per material, using regime-specific model behavior.
- **Interfaces:** `POST /forecast/{material}` internally triggers a run; results stored in `forecasts` table.
- **Depends on:** Regime Classifier, Feature Engineering.

### 4.5 Decision Engine
- **Responsibility:** Convert a forecast + inventory position + working-capital cost into a Buy/Wait/Hedge recommendation.
- **Interfaces:** Reads `forecasts`, writes `recommendations` table.
- **Depends on:** Forecast Engine output.

### 4.6 Explainability Module
- **Responsibility:** Generate SHAP-based feature attribution and a plain-language explanation string per recommendation.
- **Interfaces:** Reads model + forecast internals, writes `explanations` table linked to `recommendations`.
- **Depends on:** Forecast Engine, Decision Engine.

### 4.7 API Layer
- **Responsibility:** Expose all of the above to the frontend via REST endpoints.
- **Interfaces:** FastAPI routes (see Section 6).
- **Depends on:** All modeling/decision components.

### 4.8 Dashboard
- **Responsibility:** Present forecasts, recommendations, explanations, and data sources to the procurement user.
- **Interfaces:** Consumes the FastAPI backend.
- **Depends on:** API Layer.

## 5. Data Model
```mermaid
erDiagram
    MATERIAL ||--o{ RAW_OBSERVATION : has
    MATERIAL ||--o{ FORECAST : has
    FORECAST ||--o{ RECOMMENDATION : produces
    RECOMMENDATION ||--|| EXPLANATION : has

    MATERIAL {
        string id
        string name
        string category
    }
    RAW_OBSERVATION {
        string id
        string material_id
        date observed_date
        float value
        string unit
        string source
        string citation_url
    }
    FORECAST {
        string id
        string material_id
        date forecast_month
        float p10
        float p50
        float p90
        string regime_label
        date generated_at
    }
    RECOMMENDATION {
        string id
        string forecast_id
        string action
        float confidence
        date generated_at
    }
    EXPLANATION {
        string id
        string recommendation_id
        string top_factors_json
        string plain_language_text
    }
```

## 6. API Design
| Method | Endpoint | Purpose | Auth required |
|---|---|---|---|
| GET | `/api/materials` | List available materials (aluminium, PVC) | No |
| GET | `/api/forecast/{material}` | Get latest quantile forecast for a material | No |
| GET | `/api/recommendation/{material}` | Get current Buy/Wait/Hedge recommendation | No |
| GET | `/api/explain/{recommendation_id}` | Get factor attribution + plain-language explanation | No |
| GET | `/api/backtest/{material}` | Get historical backtest accuracy vs. naive baseline | No |
| GET | `/api/sources` | List all data sources and citations used | No |
| POST | `/api/data/refresh` | Manually trigger a data pipeline refresh (admin/demo use) | Yes (simple token) |

*No end-user auth is required for the read endpoints since this is a single-tenant hackathon prototype; a simple token protects the refresh trigger from accidental/public misuse.*

## 7. Infrastructure & Deployment
- **Environments:** local dev only is sufficient for build; a single demo deployment (frontend on Vercel, backend on Render free tier or run locally during the live demo) for submission day.
- **CI/CD:** not required at this scale — manual deploy is fine for a hackathon timeline.
- **Data refresh:** run the pipeline manually before the demo and cache results locally, so the live demo doesn't depend on external API availability.

## 8. Security Considerations
- No sensitive user data is collected — this is a market-data and recommendation tool, not a system handling PII.
- API keys for FRED/exchange-rate services are stored as environment variables, never committed to source control.
- The `/api/data/refresh` endpoint is token-protected to prevent unintended public triggering, since public API rate limits are a real constraint (see PRD Risks).

## 9. Scalability & Performance
- Expected load is minimal — a single-tenant demo tool, not a production multi-user system.
- Monthly forecast cadence means there's no need for real-time performance optimization.
- If scaled beyond the hackathon: move SQLite → Postgres, add caching for forecast reads, and consider a proper job scheduler (e.g. Airflow) for the data pipeline.

## 10. Key Technical Decisions & Tradeoffs
| Decision | Alternatives considered | Why this choice |
|---|---|---|
| SQLite for prototype storage | Postgres from day one | Zero setup overhead, sufficient for a single-tenant demo; schema is portable if scaled later |
| Quantile regression (lightgbm) over deep learning (LSTM/Transformer) | LSTM, Temporal Fusion Transformer | Limited historical data (especially for PVC) makes deep learning likely to overfit; gradient-boosted quantile regression is more robust and more explainable at this data scale |
| Rule-based + logistic regime classifier over a more complex HMM | Hidden Markov Model regime-switching | Keeps the regime logic explainable and defensible in a judge Q&A, at acceptable accuracy cost given the timeline |
| FastAPI + Next.js over a single monolith framework | Django + server-rendered templates | Clean separation lets the modeling team and frontend team work in parallel; both frameworks are free-tier deployable |

## 11. Open Technical Questions
- [ ] How much PVC history can realistically be assembled from manually logged sources — does this push the model toward a simpler baseline for PVC specifically?
- [ ] Should the regime classifier be manually labeled for the demo period (known shock events like the 2026 Hormuz disruption) to guarantee a clean demo, or fully unsupervised?
- [ ] Is Render's free tier sufficient for the live demo, or should the backend just run locally during the presentation to avoid cold-start delays?
