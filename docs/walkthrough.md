# 🎬 PriceGuard — Walkthrough Video Script

> **Total Estimated Runtime:** ~9–12 minutes
> **Format:** Screen-share recording with voiceover narration
> **Audience:** Hackathon judges, procurement stakeholders, technical reviewers
> **Tone:** Confident, concise, professional — like a product demo at a pitch event

---

## 📋 Pre-Recording Checklist

Before you hit record:

- [ ] Launch the app: run `start.bat` (or `.\start.ps1`) from the project root
- [ ] Confirm the dashboard loads at `http://localhost:3000`
- [ ] Set browser zoom to **90%** — ensures sidebar + content area are both fully visible
- [ ] Use **1920×1080** screen resolution (or 2560×1440 if available)
- [ ] Close all unnecessary browser tabs and windows
- [ ] Enable **Windows Focus Assist → Priority Only** to silence pop-up notifications
- [ ] Keep the app on the **Overview tab** at the start of the recording
- [ ] Leave the Decision Inputs at their defaults: **45 days inventory**, **10% WACC**
- [ ] Have a second browser tab ready with `http://localhost:8000/docs` for the architecture scene (optional)

---

## 🎬 SCENE 1 — Cold Open & Problem Statement

**⏱ Estimated Duration: ~60 seconds**

### Visual
Start directly on the app with the **Overview tab** loaded. Let the hero banner fill the screen. No need for a title card — the UI speaks for itself.

### Narration Script

> *"Aluminium and PVC resin together account for approximately seventy percent of total raw material cost in ACG's Films and Foils business unit. Every month, procurement teams face the same high-stakes question: do we buy now, do we wait for prices to soften, or do we hedge our exposure?*
>
> *Historically, that decision relied on gut instinct, static demand models, and delayed market reports. By the time the data arrived, the window had already moved.*
>
> *PriceGuard changes that. It is an AI-powered procurement decision advisor — trained on real, publicly verifiable commodity and macro data — that converts three to six month probabilistic price forecasts into a single, explainable action: **Buy, Wait, or Hedge**. And it does this in real time, right here on the dashboard."*

### 🎯 What to Highlight on Screen
- The **hero banner gradient** at the top of the Overview page — dark green `#1F4B43` background with the AI chip badge: `✦ AI Procurement Decision Intelligence`
- The **headline**: *"Raw Material Strategy at a Glance"*
- The **sub-copy** beneath it explaining the 70% cost context
- The **PriceGuard logo** in the top-left of the sidebar

### Presenter Tip
> Speak slowly and deliberately here. This is the "why it matters" moment. Pause for 1 second after each sentence.

---

## 🎬 SCENE 2 — App Shell & Navigation

**⏱ Estimated Duration: ~45 seconds**

### Visual
Move the cursor slowly down the **left sidebar**, pausing on each navigation item as you mention it.

### Narration Script

> *"The interface is structured around six views, all accessible from the sidebar on the left.*
>
> - *Overview — a side-by-side snapshot of both materials with their live verdicts*
> - *Aluminium — a full deep-dive: verdict, quantile forecast chart, and factor attribution*
> - *PVC Resin — the same depth for PVC, modelled along its dual feedstock routes*
> - *Backtest & Accuracy — rigorous out-of-sample validation results against a naive baseline*
> - *Sources & Assumptions — full transparency on every data feed and stated assumption*
> - *And the Sensitivity Simulator — a live what-if tool for testing custom procurement scenarios*
>
> *At the very bottom of the sidebar, two real-time decision input controls: current inventory stock in days, and the working capital cost rate — WACC. Every recommendation in the system recalculates live the moment you move these."*

### 🎯 What to Highlight on Screen
- Each sidebar nav item — hover over each briefly to trigger the hover animation
- The **active state** styling: dark green background + `#1F4B43` icon color
- The **Decision Inputs panel** at the bottom of the sidebar:
  - `Inventory Stock` range slider — 15d (Tight) to 90d (High)
  - `Working Capital (WACC)` range slider — 4% to 20%
  - `↺ Reset` button top-right of the panel
- The footer note: *"Verdicts recalculate live against configured parameters."*

---

## 🎬 SCENE 3 — Overview Tab

**⏱ Estimated Duration: ~90 seconds**

### Visual
Make sure you are on the **Overview tab**. The hero banner and two material cards should be fully visible.

### Narration Script

> *"The Overview gives the procurement manager everything they need to act — in a single glance.*
>
> *The hero banner at the top sets the context. Below it are two material decision cards — one for aluminium, one for PVC resin — rendered side by side.*
>
> *Each card tells you: the current spot price, the AI-generated recommendation as a coloured badge, the model's confidence in that call, and a one-line summary of the key market driver behind it.*
>
> *For aluminium right now — you can see the recommendation badge and the key driver note. For PVC resin — a different market regime, a different colour, a different call.*
>
> *Notice the coloured badges: dark forest green means BUY, amber means WAIT, and deep purple means HEDGE. The colour choice isn't arbitrary — it maps directly to the urgency of action required.*
>
> *From either card, clicking 'Open Deep-Dive Forecast & SHAP Evidence' takes you into the full material analysis."*

### 🎯 What to Highlight on Screen
- The **Overview hero banner** — gradient from `#1F4B43` to `#15342E`, white PriceGuard logo emblem on the right
- The **two material cards** — point at them side by side
- The **recommendation badge** on each card (BUY / WAIT / HEDGE) and their distinct colors
- The **spot price** and **decision confidence %** metric tiles inside each card
- The **key driver summary line** — red dot for shock regime, green dot for calm
- The `Open Deep-Dive Forecast & SHAP Evidence →` link at the bottom of each card
- The bottom card: **"Test Custom Inventory & Cost Scenarios"** → `Launch Sensitivity Simulator` button

---

## 🎬 SCENE 4 — Aluminium Deep-Dive: Hero Verdict Card

**⏱ Estimated Duration: ~90 seconds**

### Visual
Click **Aluminium** in the sidebar. The material deep-dive view loads with three stacked sections: Verdict Card → Forecast Chart → Explanation Panel. Focus on the **Verdict Card** first.

### Narration Script

> *"When you drill into Aluminium, the first element you see is the Verdict Card — the hero of the entire interface. This is where the system's conclusion lives.*
>
> *At the top of the card: the PriceGuard mark, the material label 'Aluminium Strategy', and a sub-tag describing the posture — for example, 'Cover Near-Term Demand / Risk Posture' for a hedge call.*
>
> *In the centre, in large display typography: the verdict word — HEDGE, or BUY, or WAIT. Right beside it, the confidence score. The model is expressing its certainty as a percentage — and anything above seventy-five percent is a high-confidence call.*
>
> *Beneath that: a plain-English rationale. One sentence. Written for a procurement manager, not a data scientist. No model jargon, no quantile terminology — just the reason why.*
>
> *At the bottom of the card: three data points. Current market spot price. The model's p50 median forecast with a percentage change indicator showing direction — up or down. And the full probabilistic range, from the p10 downside to the p90 upside risk ceiling."*

### 🎯 What to Highlight on Screen
- The **large serif verdict word** — rendered in Fraunces display font, uppercase, all caps
- The **Confidence Score** digit immediately beside it
- The **one-line reason** — the plain-language rationale paragraph
- The bottom metrics row:
  - `Current Market: $X,XXX /MT` label and value
  - Arrow `→` separator
  - `Forecast (p50 Avg)` value + `▲ +X.X%` or `▼ -X.X%` percentage change tag
  - `Probabilistic Range (p10–p90): $X,XXX – $X,XXX`
- The **👍 / 👎 feedback widget** bottom-right — *"Was this call useful?"*

### Special Case — If Shock Regime is Active (Aluminium)

> *"Notice the animated red border around the card — that is the Shock Regime alert visual. When the system detects that rolling three-month price volatility has exceeded six percent, or that China's primary aluminium production is approaching the government-imposed 45 million tonne smelting ceiling, it escalates the regime from Calm to Shock. The card border pulses, the header badge turns red, and the SHOCK ALERT indicator appears in the top-right of the card.*
>
> *This is a deliberate, unmissable signal — because in a shock regime, the uncertainty band widens significantly and the case for hedging or acting quickly becomes much stronger."*

### 🎯 What to Highlight on Screen (Shock Regime)
- The **animated red border beam** around the entire card perimeter
- The **`SHOCK ALERT` badge** — red background, `ShieldAlert` icon, animated bounce
- The **pulsing `Elevated Risk (Shock Regime)`** badge in the sticky header (red, with alert triangle icon)

---

## 🎬 SCENE 5 — Forecast Chart: Quantile Price Bands

**⏱ Estimated Duration: ~75 seconds**

### Visual
Scroll down past the Verdict Card to the **ForecastChart** component. It should show a full-width chart with historical data and forward projections.

### Narration Script

> *"Directly below the verdict is the six-month quantile forecast chart. And this is important — this is not a single price prediction line. It is a full probabilistic band.*
>
> *The solid dark line traces the historical actual spot price — twenty-four months of real market data, pulled from FRED and World Bank feeds. At the forecast cutoff — marked by a dashed vertical divider — three forward curves emerge: the p10 tenth-percentile downside, the p50 median expected path, and the p90 ninetieth-percentile upside risk.*
>
> *The shaded region between p10 and p90 represents the full range of plausible outcomes the model sees. A narrow band means the market is predictable. A wide band means uncertainty is elevated — and that's precisely when the system tends to recommend hedging rather than committing fully to a buy or a wait position.*
>
> *Hover over any data point on the chart to see the exact price values at each quantile."*

### 🎯 What to Highlight on Screen
- The **shaded uncertainty band** between the p10 and p90 lines — the fill color is translucent green
- The **vertical dashed separator line** dividing historical data from forecast
- The **three forward lines**: p10 (lower bound), p50 (center), p90 (upper bound)
- The **custom hover tooltip** — hover over a forecast point and show: p10, p50, p90 values with labels
- The **regime label** displayed inside or near the chart (Calm / Shock)
- The chart legend — if visible: `Historical`, `p50 Forecast`, `p10/p90 Band`

### Presenter Tip
> *"The key insight here: instead of saying 'aluminium will be $2,850 next month', the model says 'the most likely outcome is $2,850, but in a downside scenario it could be $2,600, and in a shock upside scenario it could reach $3,100.' That range is exactly what the decision logic uses to determine whether we Buy, Wait, or Hedge."*

---

## 🎬 SCENE 6 — SHAP Explanation Panel: "Why This Call?"

**⏱ Estimated Duration: ~90 seconds**

### Visual
Scroll down further to the **ExplanationPanel** section — the collapsible panel with the compass icon and the heading *"Why this call? — Factor Attribution & Evidence"*.

### Narration Script

> *"This is arguably the most important part of the system: the explainability layer.*
>
> *A recommendation is only as useful as the trust you can place in it. And trust requires explanation. So every verdict is accompanied by this panel — which answers in plain English: why did the model make this call?*
>
> *At the top: a narrative paragraph summarising the two or three key reasons. No quantile terminology, no model coefficients — just the reasoning as a competent analyst would explain it.*
>
> *Below that: the individual contributing factors, each shown with its name, its directional influence — bullish, bearish, or neutral — and a weight bar showing how much that factor contributed to the final recommendation.*
>
> *And critically — every single factor has a 'Verify Source' link. Click it, and you land directly on the live public data feed that drove that factor."*

### Walk Through Each Factor (Example — Aluminium Shock Regime)

**Factor 1: China Capacity Cap Proximity** — Bearish, ~78%
> *"China's primary aluminium production is at 99.8% of the 45-million-tonne annual smelting cap set by the Chinese government. There is structurally no room for incremental supply — which means any demand spike translates directly into price pressure. This is the single largest driver of the current hedge call."*
- **Click `Verify Source`** → opens the International Aluminium Institute statistics page

**Factor 2: 3-Month Rolling Volatility** — Bearish, ~65%
> *"Price has moved more than six percent in the last three months — the threshold that triggers the Shock Regime classification. In a shock regime, the model widens the p10–p90 spread and shifts the decision toward hedging."*
- **Click `Verify Source`** → opens FRED PALUMUSDM series

**Factor 3: USD Broad Index** — Bullish, ~42%
> *"The dollar is weakening on a trade-weighted basis. A weaker dollar typically supports commodity prices denominated in USD — providing partial upward support to aluminium, though not sufficient to flip the hedge call."*

### 🎯 What to Highlight on Screen
- The **collapsible toggle** — collapse it and re-expand it to show the animation
- The **plain-language narrative** block at the top — with the sparkle icon
- The **factor list** — each factor card with name, direction badge, and weight bar
- The **direction badges**: BULLISH (blue tint), BEARISH (amber tint), NEUTRAL (grey)
- The **progress bar fill** — watch it animate in from 0% to the factor's weight
- The **`Verify Source ↗`** link on each factor — click at least one live during the recording

### Presenter Tip
> *"This is what separates PriceGuard from a black-box system. A CFO can audit this. A procurement manager can challenge it. And anyone can independently verify the underlying data by clicking 'Verify Source'."*

---

## 🎬 SCENE 7 — Switching to PVC Resin

**⏱ Estimated Duration: ~45 seconds**

### Visual
Click **PVC Resin** in the sidebar, or use the **material switcher tabs** in the sticky header. The view re-renders with PVC data.

### Narration Script

> *"Let's switch to PVC Resin — ACG's other principal raw material, used in rigid blister films for pharmaceutical packaging.*
>
> *PVC is a fundamentally different market to model. Unlike aluminium, where a single LME cash price dominates, PVC pricing is driven by two independent feedstock routes: the carbide route — priced off coal and industrial electricity costs in China — and the ethylene route — priced off Brent crude and naphtha in Western markets. PriceGuard decomposes both tracks and synthesises them into a blended forecast.*
>
> *In the current environment, with crude feedstock costs softening and adequate warehouse inventory at the default 45-day level, the system is recommending WAIT — an amber signal, meaning a more favorable entry point is expected in the near term."*

### 🎯 What to Highlight on Screen
- The **material switcher tabs** in the header — `Aluminium (PALUMUSDM)` ↔ `PVC Resin (Feedstock-Blended)`
- The **material sub-tag** in the header — toggling between `70% ACG Foil RM` and `70% ACG Blister RM`
- The **WAIT badge** in amber on the PVC Verdict Card — contrasting with Aluminium's HEDGE in purple
- The **Calm regime badge** — green `✓ Calm / Structural Drift` in the header for PVC
- The different quantile band width on the PVC forecast chart (likely narrower — less volatile)

---

## 🎬 SCENE 8 — Sensitivity Simulator (Most Interactive Scene)

**⏱ Estimated Duration: ~120 seconds**

### Visual
Click **Sensitivity Simulator** in the sidebar. The two-column simulator view loads: parameter controls on the left, live simulated verdict on the right.

### Narration Script

> *"Now for the feature that makes PriceGuard a decision tool, not just a report: the Sensitivity Simulator.*
>
> *It answers the most common procurement question: 'How does the recommendation change if my situation is different from the default?' Different companies have different inventory positions and different cost of capital. This simulator lets you calibrate the system to your exact operational reality — and see the verdict change live, without a page reload.*
>
> *On the left: the scenario parameter controls. You choose the material, set your current inventory position in days on hand, and set your working capital cost rate. On the right: the recommendation recalculates in real time as you move the sliders."*

### Live Demo — Step by Step

**Step 1 — Start at defaults**
> Set: Aluminium, 45 days, 10% WACC. Read the verdict aloud.
> *"At our standard operating parameters — 45 days of inventory and ten percent WACC — the model recommends HEDGE with 82% confidence."*

**Step 2 — Drop inventory to 15 days**
> Drag the inventory slider all the way left to 15 days. Pause. Watch the verdict update.
> *"Now let's simulate a supply emergency. I'm dropping inventory to 15 days — well below safety stock. Watch the verdict update instantly: the system re-evaluates and may flip to BUY, because the financial cost of a stockout at these inventory levels now outweighs the holding cost of buying early, even if prices aren't ideal."*

**Step 3 — Push inventory to 85 days**
> Drag the inventory slider to 85 days.
> *"At 85 days — a high buffer position — there's no urgency regardless of market conditions. The recommendation softens, and the rationale reflects the comfortable inventory headroom."*

**Step 4 — Use a Preset: "High Interest Environment (18% WACC)"**
> Click the preset button.
> *"The quick scenario presets let you test common business conditions instantly. In a tight credit environment with 18% WACC, carrying large amounts of inventory becomes expensive. The threshold for committing to a buy shifts significantly — and you can see that reflected immediately in the simulated call and its rationale."*

**Step 5 — Reset to Standard Operating**
> Click the `Standard Operating (45d, 10% WACC)` preset.
> *"Back to standard. Notice how the confidence score, the rationale text, and the verdict badge all update with each parameter change — this isn't a static scenario tool, it's a live recalculation engine."*

### 🎯 What to Highlight on Screen
- The **live verdict recalculation** — the large action badge (BUY / WAIT / HEDGE) changing as you move sliders
- The **confidence score** changing alongside the verdict
- The **"Adjusted Decision Rationale"** text updating with each parameter change
- The **metric tiles**: `Spot Price`, `Expected p50`, `Market Regime` — confirm they reflect the selected material
- All **four scenario preset buttons** — click through them during the demo
- The loading state (brief spinner) while the API call completes

### Presenter Tip
> *"This is the feature that gets the most engagement in a live stakeholder demo. Let the verdict actually flip on screen before moving on — the visual impact of BUY → WAIT → HEDGE under different parameters makes the model logic immediately tangible."*

---

## 🎬 SCENE 9 — Backtest & Accuracy Validation

**⏱ Estimated Duration: ~90 seconds**

### Visual
Click **Backtest & Accuracy** in the sidebar. The four scorecards and comparison chart load.

### Narration Script

> *"Every AI system that makes consequential recommendations needs to be validated on data it has never seen. The Backtest view shows precisely how PriceGuard performed on historical out-of-sample data.*
>
> *The methodology is walk-forward expanding window — the gold standard for time-series validation. At each step, the model is retrained only on data available up to T-minus-one. There is no look-ahead leakage. No data snooping. The model earns its score the hard way.*
>
> *At the top: four performance scorecards."*

### Walk Through Each Scorecard

**Scorecard 1 — Forecast Error (MAPE)**
> *"Mean Absolute Percentage Error. PriceGuard achieves X percent — compared to the naive baseline at Y percent. The naive baseline just assumes next month's price equals this month's price — a common but weak benchmark. PriceGuard beats it by Z percent in forecast precision."*

**Scorecard 2 — Directional Accuracy**
> *"More relevant for procurement decisions than raw error: directional accuracy. Did the model correctly predict whether prices would go up or down? PriceGuard achieves X percent directional accuracy — above our sixty-percent target threshold, and significantly better than the naive model."*

**Scorecard 3 — Validation Window**
> *"The backtest runs across N monthly cycles, from [start date] through [end date] — covering multiple commodity price cycles including post-pandemic supply chain shocks."*

**Scorecard 4 — Methodology**
> *"Walk-Forward Expanding — with no look-ahead leakage. Models retrained on history up to T-minus-one."*

### The Backtest Chart

> *"Below the scorecards: the historical forecast comparison chart. The solid black line is the actual spot price at each period. The dashed green line is what PriceGuard's model would have predicted at that point in time. The faded brown line is the naive T-minus-one baseline.*
>
> *Hover over any point to see the exact values — actual price, PriceGuard's call, and the naive forecast — plus the absolute error for each. You can switch between Aluminium and PVC benchmarks using the material selector at the top."*

### 🎯 What to Highlight on Screen
- The **four scorecard tiles** — especially the `✓ X% lower error vs baseline` sub-stat in green under MAPE
- The **`+X% directional edge (Target: >60%)`** text under Directional Accuracy
- The **backtest chart** — hover over 2–3 data points to show the custom tooltip
- The `Aluminium Benchmark` ↔ `PVC Resin Benchmark` switcher at the top-right
- The chart legend: `Actual Price` / `PriceGuard Forecast` / `Naive Baseline`

---

## 🎬 SCENE 10 — Sources & Assumptions (Transparency Layer)

**⏱ Estimated Duration: ~60 seconds**

### Visual
Click **Sources & Assumptions** in the sidebar. The searchable sources table and assumptions grid load.

### Narration Script

> *"Transparency is non-negotiable in a system that influences real procurement decisions. The Sources view documents every single data feed PriceGuard ingests — with a direct verification link for each one.*
>
> *You can search by feed name, series, or material. You can filter by type: API feeds, CSV downloads, or manually logged reference series. And you can click 'Verify Feed' on any row to open the live source directly.*
>
> *Below the sources table: the Stated Procurement Assumptions — the default parameters baked into the decision logic, all configurable: the 45-day inventory buffer, the 10% WACC, the 45 million tonne China smelting cap, and the 55-45 carbide-to-ethylene PVC route composition estimate."*

### Live Demo Steps
1. **Type `aluminium` in the search bar** — watch the table filter live
2. **Click `API` in the type filter** — narrate: *"Filtering to just the API-driven feeds"*
3. **Click `Verify Feed ↗`** on the **LME Aluminium (PALUMUSDM)** row — it opens FRED in a new tab
4. **Scroll down** to the Stated Assumptions grid — briefly read out the key assumption values

### 🎯 What to Highlight on Screen
- The **search input** filtering the table in real time
- The **type filter chips**: ALL / API / CSV Download / Manual
- The `Showing X of Y public feeds` count updating as you filter
- The **`Verify Feed ↗`** link — click at least one live
- The **Stated Assumptions cards** in the grid below:
  - `Inventory Buffer: 45 days`
  - `WACC: 10% / year`
  - `China Smelting Cap: 45 Mt/year`
  - `PVC Route Split: 55% Carbide / 45% Ethylene`

---

## 🎬 SCENE 11 — Header Controls & Data Refresh

**⏱ Estimated Duration: ~30 seconds**

### Visual
Navigate back to **Overview** or **Aluminium**. Point to the **sticky header bar** at the top of the content area.

### Narration Script

> *"The sticky header at the top gives you three persistent controls: the material quick-switcher tabs, the current market regime badge, and the data refresh action.*
>
> *The regime badge is live — it shows either Calm / Structural Drift in green, or Elevated Risk in pulsing red, depending on the current volatility reading.*
>
> *Clicking Refresh Data triggers the full backend pipeline: pulling the latest FRED API data, re-engineering features, re-training the LightGBM models, re-classifying the regime, and updating all recommendations and explanations. In a production deployment, this would run automatically on a monthly schedule aligned to commodity report releases."*

### 🎯 What to Highlight on Screen
- The **material switcher tabs** — `Aluminium (PALUMUSDM)` and `PVC Resin (Feedstock-Blended)`
- The **regime badge** — green `✓ Calm / Structural Drift` or red pulsing `⚠ Elevated Risk (Shock Regime)`
- **Click the Refresh Data button** — show the `↺` icon spinning and the `Refreshing…` label
- The **toast notification** appearing bottom-right: `Data pipeline refreshed with latest public series & model predictions!`
- The **`Model Cadence: August 2026`** timestamp displayed in the header

---

## 🎬 SCENE 12 — Technical Architecture (Optional — Can Be a Slide Cut-Away)

**⏱ Estimated Duration: ~60 seconds**

### Visual
Either switch to a **browser tab showing `http://localhost:8000/docs`** (FastAPI Swagger UI), or narrate over the app while keeping it visible.

### Narration Script

> *"Under the hood, PriceGuard is built on a FastAPI Python backend and a Next.js TypeScript frontend. The data layer ingests from seven public sources: FRED Federal Reserve Economic Data for aluminium and Brent crude prices, the World Bank Commodity Markets pink sheet, the International Aluminium Institute for China production statistics, ICIS manually logged PVC reference series, and the Frankfurter Exchange API for FX rates.*
>
> *Feature engineering adds domain-specific signals that general commodity models miss: China's proximity to the 45-million-tonne smelting cap, a PVC feedstock route index decomposed into its carbide and ethylene components, three-month rolling volatility and drawdown for regime classification, and price momentum indicators.*
>
> *The LightGBM quantile regression engine is trained separately for each of the three quantiles — p10, p50, and p90 — producing a full probabilistic output. The decision engine then applies threshold logic against the p90–p10 band width, the p50 slope, the regime state, and the user's inventory and WACC inputs to arrive at the final call.*
>
> *SHAP feature importance values drive the attribution layer, and a plain-language template maps the top factors into human-readable explanations — each with a citation URL."*

### 🎯 What to Show (if showing FastAPI Swagger)
- Open `http://localhost:8000/docs` in a new tab
- Briefly scroll through the endpoint list — highlight:
  - `GET /api/recommendation/{material_id}` — the main decision endpoint
  - `GET /api/forecast/{material_id}` — returns the quantile curves
  - `GET /api/explain/{recommendation_id}` — returns SHAP attribution
  - `POST /api/decision/simulate` — the real-time simulator endpoint

---

## 🎬 SCENE 13 — Closing & Call to Action

**⏱ Estimated Duration: ~45 seconds**

### Visual
Return to the **Overview tab**. Let the full dashboard sit on screen — both material cards visible, hero banner at the top. Speak clearly and unhurriedly.

### Narration Script

> *"PriceGuard is a complete, end-to-end procurement intelligence system.*
>
> *From raw public data ingestion, through probabilistic quantile forecasting and market regime detection, through explainable decision logic with SHAP attribution, through a real-time sensitivity simulator — it covers every step of the recommendation journey.*
>
> *It is not a black box. Every recommendation is auditable: the data sources are public and linked, the model performance is rigorously backtested on out-of-sample data, and the factors driving every call are cited to their source.*
>
> *A procurement manager can use it with confidence on a Monday morning. A CFO can audit it on a Tuesday. And a data team can extend it on a Wednesday.*
>
> *This is PriceGuard — AI that earns trust."*

### 🎯 Final Visual
- Hold on the **Overview page** for 3 seconds after narration ends
- Let the cursor rest near the PriceGuard logo in the sidebar
- Fade out or hard cut

---

## 📐 Recommended Timestamp Structure

| Time | Scene |
|------|-------|
| `0:00 – 1:00` | Scene 1 — Cold Open & Problem Statement |
| `1:00 – 1:45` | Scene 2 — App Shell & Navigation |
| `1:45 – 3:15` | Scene 3 — Overview Tab |
| `3:15 – 4:45` | Scene 4 — Aluminium Verdict Card |
| `4:45 – 6:00` | Scene 5 — Forecast Chart |
| `6:00 – 7:30` | Scene 6 — SHAP Explanation Panel |
| `7:30 – 8:15` | Scene 7 — Switch to PVC Resin |
| `8:15 – 10:15` | Scene 8 — Sensitivity Simulator |
| `10:15 – 11:45` | Scene 9 — Backtest & Accuracy |
| `11:45 – 12:45` | Scene 10 — Sources & Assumptions |
| `12:45 – 13:15` | Scene 11 — Header Controls & Refresh |
| `13:15 – 14:15` | Scene 12 — Architecture (optional) |
| `14:15 – 15:00` | Scene 13 — Closing |

---

## ✅ Key Selling Points — Do Not Skip Any of These

These are the moments that will land with judges and stakeholders. Make sure each one gets explicit air time:

| # | Point | Where to Show It |
|---|-------|-----------------|
| 1 | **Not a black box** — every factor has a live citation URL | Scene 6 — click Verify Source |
| 2 | **Probabilistic, not a point estimate** — p10/p50/p90 quantile bands | Scene 5 — forecast chart band |
| 3 | **Live recalculation** — verdict updates as inventory/WACC sliders move | Scene 8 — drag the sliders |
| 4 | **Domain-specific features** — China 45Mt cap, PVC dual feedstock route | Scene 6 — factor cards |
| 5 | **Rigorously backtested** — walk-forward, no look-ahead, beats naive | Scene 9 — scorecard tiles |
| 6 | **100% public data** — FRED, World Bank, IAI, ICIS — all verifiable | Scene 10 — click Verify Feed |
| 7 | **Plain-language output** — written for a procurement manager, not a data scientist | Scene 4 — one-line reason |
| 8 | **Shock regime detection** — dynamically widens uncertainty in volatile markets | Scene 4 — red border beam |

---

## 🎙️ General Presenter Tips

| Tip | Detail |
|-----|--------|
| **Pace** | Target 120–140 words per minute on technical sections. Slow down for key reveal moments (verdict word, confidence score) |
| **Pause on tab switches** | Wait 1–2 full seconds after clicking a new tab before starting narration — let the UI load and settle |
| **Use the cursor deliberately** | Hover slowly over each element you're describing. Don't let the cursor drift off-screen |
| **Let changes land** | In the Simulator, drag the slider, then *pause for 1–2 seconds* before narrating what changed — let the verdict visibly flip first |
| **Name the colors** | When the verdict badge appears say "forest green for BUY", "amber for WAIT", "deep purple for HEDGE" — reinforce the visual language verbally |
| **Click Verify Source live** | Don't just mention it — click it. Opening the FRED page or IAI stats page on screen is the single most credibility-building moment in the demo |
| **Practice the Simulator scene** | This is your most interactive section. Run through it twice before recording to build muscle memory |
| **Shock regime** | If the app is in Calm regime during recording, verbally describe what Shock looks like: red animated border, pulsing header badge, SHOCK ALERT tag on the Verdict Card |
