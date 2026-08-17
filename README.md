<div align="center">
  <img src="frontend/public/logos/variation_1.svg" width="360" alt="PriceGuard Logo" />

  <h3>AI-Powered Raw Material Buying Advisor for ACG Films & Foils</h3>

  <p>
    <a href="https://python.org"><img src="https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat&logo=python&logoColor=white" alt="Python" /></a>
    <a href="https://fastapi.tiangolo.com"><img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat&logo=fastapi&logoColor=white" alt="FastAPI" /></a>
    <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16-000000?style=flat&logo=next.js&logoColor=white" alt="Next.js" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" /></a>
    <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-blue.svg" alt="License: GPL v3" /></a>
  </p>
</div>

---

## 1. Executive Summary

Aluminium and PVC resin account for approximately **70% of total manufacturing costs** in ACG's Films & Foils business unit. Traditional commodity buying relies on static macro-demand models, historical sales trends, and subjective market intuition.

**PriceGuard** bridges the gap between raw statistical price forecasting and strategic procurement execution. Rather than providing an isolated price number, PriceGuard converts 3-6 month probabilistic quantile price trajectories ($p_{10}, p_{50}, p_{90}$) and market regime detection into immediate, actionable procurement recommendations: **Buy Now**, **Wait**, or **Hedge**, supported by plain-language SHAP factor attribution and verifiable public citations.

---

## 2. Core Capabilities

### Probabilistic Quantile Price Forecasting
- **Quantiles:** 10th percentile ($p_{10}$ downside), 50th percentile ($p_{50}$ expected median), and 90th percentile ($p_{90}$ upside risk).
- **Model Engine:** Gradient-Boosted Quantile Regressors (LightGBM) trained on historical monthly commodity series, macro drivers, and domain-engineered features.

### Market Regime Classification
- Classifies market conditions into **Calm / Structural Drift** or **Elevated Risk / Shock**.
- Uses rolling 3-month return volatility ($>6\%$ threshold), 3-month drawdown metrics ($<-10\%$), and geopolitical disruption flags (e.g., Strait of Hormuz supply bottlenecks).
- Conditioned forecasting behavior dynamically widens uncertainty spreads during shock regimes.

### Domain-Specific Feature Engineering
- **China Capacity-Cap Proximity:** Real-time distance-to-cap tracking against China's 45-million-tonne self-imposed annual primary smelting ceiling.
- **PVC Feedstock-Route Decomposition:** Deconstructs PVC pricing into dual independent tracks:
  - *Carbide Route (China):* Coal and industrial electricity cost proxy.
  - *Ethylene Route (Western/Global):* Brent crude and naphtha feedstock proxy.

### Decision Engine & Explainability Layer
- **Action Derivation:** Translates $(p_{90} - p_{10})$ band width, $p_{50}$ slope trajectory, market regime, current warehouse inventory stock (days), and annual cost of capital (WACC) into a concrete recommendation:
  - **BUY:** Significant upward price momentum where procurement savings outweigh holding costs or inventory is below safety targets.
  - **WAIT:** Stable or downward price drift with adequate warehouse stock.
  - **HEDGE:** Elevated volatility, shock regime, or wide uncertainty bounds requiring risk-mitigating partial forward coverage.
- **SHAP Attribution:** Calculates feature importance contributions and generates plain-language, non-technical explanations with direct links to verified public data feeds.

### Walk-Forward Backtesting Validation
- Out-of-sample expanding window validation against a naive baseline (*"Next Month = Current Month"*).
- Reports Mean Absolute Percentage Error (MAPE) and Directional Accuracy ($>60\%$ target).

---

## 3. System Architecture

```mermaid
graph TD
    subgraph Data Layer
        FRED[FRED API - PALUMUSDM, DCOILBRENTEU, DTWEXBGS] --> Pipeline[Data Ingestion Pipeline]
        WB[World Bank Commodity Markets] --> Pipeline
        ICIS[ICIS Manually Logged PVC Reference Series] --> Pipeline
        IAI[IAI China Production Data] --> Pipeline
        Pipeline --> DB[(SQLite Database)]
    end

    subgraph Feature Engineering & Modeling
        DB --> FeatureEng[Feature Engineering<br/>China 45Mt Cap Proximity, PVC Route Split]
        FeatureEng --> Regime[Regime Classifier<br/>Calm vs. Shock]
        Regime --> Forecast[LightGBM Quantile Forecast Engine<br/>p10 / p50 / p90]
        Forecast --> Backtest[Walk-Forward Validation Engine]
    end

    subgraph Decision & Explainability
        Forecast --> Decision[Decision Engine<br/>Buy / Wait / Hedge Logic]
        Decision --> SHAP[SHAP Factor Attribution]
        SHAP --> PlainLang[Plain-Language Generator]
    end

    subgraph Presentation Layer
        Decision --> API[FastAPI REST Backend]
        PlainLang --> API
        Backtest --> API
        API --> UI[Next.js Dashboard + Sensitivity Simulator]
    end
```

---

## 4. Repository Structure

```text
priceguard/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes_backtest.py        # Walk-forward validation results
│   │   │   ├── routes_data.py            # On-demand pipeline refresh trigger
│   │   │   ├── routes_explain.py         # SHAP attribution & citations
│   │   │   ├── routes_forecast.py        # Quantile curves & confidence bands
│   │   │   ├── routes_materials.py       # Material catalogue & spot prices
│   │   │   ├── routes_recommendation.py  # Buy/Wait/Hedge verdicts
│   │   │   ├── routes_simulation.py      # Live sensitivity parameter simulation
│   │   │   └── routes_sources.py         # Verified sources catalog & assumptions
│   │   ├── data_pipeline/
│   │   │   ├── feature_engineering.py    # Cap proximity, PVC route indices, momentum
│   │   │   ├── ingest.py                 # SQLite database population & pipeline
│   │   │   └── seed_data.py              # Curated 2021–2026 historical series & citations
│   │   ├── decision_engine/
│   │   │   ├── engine.py                 # Buy / Wait / Hedge evaluation logic
│   │   │   └── explainability.py         # Factor template mapping & attribution
│   │   ├── forecast_engine/
│   │   │   ├── backtest.py               # Walk-forward validator vs naive baseline
│   │   │   ├── model.py                  # LightGBM quantile regression engine
│   │   │   └── regime.py                 # Calm vs shock volatility classifier
│   │   ├── config.py                     # App configuration & procurement defaults
│   │   ├── database.py                   # SQLite connection & schema initialization
│   │   ├── main.py                       # FastAPI application bootstrap & CORS
│   │   ├── models.py                     # SQLAlchemy ORM & Pydantic schemas
│   │   └── services.py                   # Service layer connecting models & API
│   ├── requirements.txt                  # Python dependencies
│   ├── run_server.py                     # Backend server entrypoint
│   └── verify_pipeline.py                # End-to-end backend test script
├── docs/
│   ├── architecture.md                   # System architecture specification
│   ├── design-concept.md                 # Visual design principles & tokens
│   ├── design.md                         # UI specifications & wireframes
│   ├── feature.md                        # Complete functional feature index
│   ├── phases.md                         # Development roadmap
│   ├── prd.md                            # Product Requirements Document
│   ├── todo.md                           # Progress tracker
│   └── walkthrough.md                    # Project walkthrough & validation guide
├── frontend/
│   ├── public/
│   │   ├── logos/
│   │   │   ├── variation_1.png           # Logo with text (PNG)
│   │   │   ├── variation_1.svg           # Logo with text (SVG)
│   │   │   ├── variation_2.png           # Emblem without text (PNG)
│   │   │   └── variation_2.svg           # Emblem without text (SVG)
│   │   ├── favicon.ico
│   │   └── favicon.svg
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css               # Design tokens, fonts, and animation classes
│   │   │   ├── layout.tsx                # Root layout & document metadata
│   │   │   └── page.tsx                  # Main application container & view coordinator
│   │   ├── components/
│   │   │   ├── BacktestView.tsx          # Baseline accuracy comparison charts
│   │   │   ├── ExplanationPanel.tsx      # Progressive disclosure SHAP evidence
│   │   │   ├── ForecastChart.tsx         # Recharts shaded confidence band chart
│   │   │   ├── Header.tsx                # Material switcher, regime badge, refresh action
│   │   │   ├── OverviewGrid.tsx          # Dual material overview comparison cards
│   │   │   ├── Sidebar.tsx               # Navigation & live parameter quick controls
│   │   │   ├── SimulatorView.tsx         # Real-time sensitivity scenario sliders
│   │   │   ├── SourcesView.tsx           # Searchable public feeds directory & citations
│   │   │   └── VerdictCard.tsx           # Hero verdict card with shock Border Beam
│   │   └── lib/
│   │       ├── api.ts                    # API client with zero-downtime cached fallback
│   │       └── types.ts                  # TypeScript interfaces
│   ├── package.json                      # Frontend dependencies
│   └── tsconfig.json                     # TypeScript configuration
├── install.bat                           # One-click Windows dependency installer
├── start.bat                             # One-click Windows launch script
├── start.ps1                             # One-click PowerShell launch script
├── LICENSE                               # GNU General Public License v3.0
└── README.md                             # Project documentation
```

---

## 5. Public Data Sources & Citations

All data ingested by PriceGuard is derived from free, public, and verifiable sources per hackathon criteria:

| Feed / Indicator | Type | Frequency | Source / Citation | Applies To |
|---|---|---|---|---|
| **LME Aluminium Cash Price (`PALUMUSDM`)** | API | Monthly | [FRED Federal Reserve Economic Data](https://fred.stlouisfed.org/series/PALUMUSDM) | Aluminium |
| **World Bank Commodity Markets (Pink Sheet)** | Download | Monthly | [World Bank Data](https://www.worldbank.org/en/research/commodity-markets) | Aluminium, Macro |
| **Brent Crude Oil Price (`DCOILBRENTEU`)** | API | Daily / Monthly | [FRED Federal Reserve Economic Data](https://fred.stlouisfed.org/series/DCOILBRENTEU) | PVC Resin, Macro |
| **U.S. Dollar Broad Index (`DTWEXBGS`)** | API | Weekly / Monthly | [FRED Federal Reserve Economic Data](https://fred.stlouisfed.org/series/DTWEXBGS) | Macro |
| **China Primary Aluminium Production** | Report | Monthly | [International Aluminium Institute](https://www.world-aluminium.org/statistics/) | Aluminium |
| **PVC Reference Price Points** | Published Reports | Monthly | [ICIS Market Intelligence (Public Reports)](https://www.icis.com/explore/resources/news/) | PVC Resin |
| **Foreign Exchange Rates** | API | Daily | [Frankfurter Exchange API](https://api.frankfurter.app/) | Macro |

---

## 6. Stated Procurement Assumptions

1. **Default Inventory Buffer:** 45 days of production demand (configurable between 15-90 days).
2. **Working Capital Cost (WACC):** 10.0% per annum (configurable between 4.0%-20.0%).
3. **China Primary Aluminium Smelting Cap:** 45.0 Mt/year self-imposed ceiling.
4. **PVC Route Composition:** Estimated 55% carbide-based supply (Asia) and 45% ethylene-based supply (Global).
5. **Hedge Definition:** Qualitative procurement posture (securing 30%-50% of forward demand under uncertainty) rather than execution of complex financial derivatives.

---

## 7. Getting Started

### Prerequisites
- **Python:** 3.11 or later
- **Node.js:** 18.0 or later (Node v20+ recommended)
- **npm:** 9.0 or later

### Quick Start (One-Click)

On Windows, execute the root launch script:
```cmd
start.bat
```
*Or via PowerShell:*
```powershell
.\start.ps1
```

This will automatically launch the FastAPI backend, start the Next.js development server, and open `http://localhost:3000` in your default browser.

---

### Manual Setup

#### 1. Backend Setup
```bash
cd backend
python -m pip install -r requirements.txt
python verify_pipeline.py
python run_server.py
```
*The FastAPI backend will be available at `http://localhost:8000`. Interactive OpenAPI documentation is accessible at `http://localhost:8000/docs`.*

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*The Next.js dashboard will be available at `http://localhost:3000`.*

---

## 8. REST API Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/materials` | List materials with spot prices and current verdicts | No |
| `GET` | `/api/forecast/{material_id}` | Retrieve 24m history and 6m quantile forecast curves | No |
| `GET` | `/api/recommendation/{material_id}` | Retrieve current Buy/Wait/Hedge recommendation | No |
| `GET` | `/api/explain/{recommendation_id}` | Retrieve SHAP feature attribution weights and citations | No |
| `GET` | `/api/backtest/{material_id}` | Retrieve walk-forward validation series and MAPE metrics | No |
| `GET` | `/api/sources` | List all verified data feeds and stated assumptions | No |
| `POST` | `/api/decision/simulate` | Calculate real-time verdicts for custom inventory & WACC | No |
| `POST` | `/api/data/refresh` | Trigger data pipeline re-ingestion and model re-training | Header Token |

---

## 9. Verification & Quality Assurance

To execute automated backend verification:
```bash
python backend/verify_pipeline.py
```

To validate frontend TypeScript and production bundling:
```bash
cd frontend
npm run build
```

---

## 10. License

This project is developed for the Smart Buy AI Raw Material Price Prediction challenge and is licensed under the **GNU General Public License v3.0 (GPL-3.0)**. See the [LICENSE](LICENSE) file for details.
