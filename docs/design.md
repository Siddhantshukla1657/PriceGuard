# PriceGuard — Design Document

> **Status:** Draft | **Last updated:** August 17, 2026

## 1. Design Principles
- **Decision first, chart second.** The Buy/Wait/Hedge call is the headline of every material's view — the forecast chart supports it, it doesn't lead.
- **Confidence should be visible, not hidden.** Every number shown as a range, never a false-precision single value.
- **Explainability by default.** No recommendation appears without its reasoning one tap/click away — never a bare verdict.
- **Trustworthy over flashy.** This is a procurement tool, not a trading app — calm, legible, data-forward visuals over dramatic gamified UI.
- **Every claim is traceable.** Data sources and assumptions are always accessible from the screen that uses them, not buried in an appendix.

## 2. User Flows

### 2.1 Primary flow — Check today's recommendation
```mermaid
flowchart LR
    A[Dashboard Home] --> B[Select Material: Aluminium or PVC]
    B --> C[Material Detail View]
    C --> D{Want to know why?}
    D -->|Yes| E[Explanation Panel]
    D -->|No| F[Done - act on recommendation]
    E --> F
```
Narrative: The procurement user lands on the dashboard home, which immediately shows both materials with their current recommendation badge (Buy/Wait/Hedge) at a glance. They click into a material to see the forecast chart with confidence band and the recommendation card. If they want to understand the "why," they open the explanation panel, which shows the top contributing factors in plain language plus citations. They can then act on the recommendation outside the tool.

### 2.2 Secondary flow — Judge/evaluator trust-check
```mermaid
flowchart LR
    A[Dashboard Home] --> B[Backtest / Accuracy View]
    B --> C[See PriceGuard vs Naive Baseline]
    C --> D[Data Sources Page]
    D --> E[Verify citations]
```
Narrative: A judge or skeptical analyst wants to verify the tool isn't just a black box. They navigate to the backtest view to see accuracy vs. a naive baseline, then to the data sources page to confirm every input is public and cited.

## 3. Key Screens / Views

### 3.1 Dashboard Home
- **Purpose:** At-a-glance status for both materials.
- **Key elements:** Two material cards (Aluminium, PVC Resin), each showing current price, recommendation badge (color-coded), and a mini sparkline of recent price movement.
- **States:** empty state — "No forecast yet, run data refresh" (dev/demo only); loading — skeleton cards; error — "Couldn't load latest forecast, showing last cached result" with timestamp; populated — full cards as described.

### 3.2 Material Detail View
- **Purpose:** Deep-dive into one material's forecast and recommendation.
- **Key elements:** Price history + forecast chart with shaded confidence band (10th/50th/90th percentile), regime indicator ("Calm" / "Elevated risk"), recommendation card with action + one-line reason, link to full explanation.
- **States:** empty — shouldn't occur once data pipeline has run once; loading — chart skeleton; error — fallback to last cached forecast with a visible "stale data" flag; populated — full chart + recommendation.

### 3.3 Explanation Panel
- **Purpose:** Build trust in the recommendation by showing its reasoning.
- **Key elements:** Top 2–3 contributing factors as short plain-language statements (e.g. "China is near its production cap, which historically pushes prices up"), a simple horizontal bar showing relative factor weight, and inline citations linking to source data.
- **States:** loading — text skeleton; error — "Explanation temporarily unavailable" with a retry action; populated — full factor breakdown.

### 3.4 Backtest / Accuracy View
- **Purpose:** Show PriceGuard's forecast performance against a naive baseline, for trust and transparency.
- **Key elements:** A simple chart comparing PriceGuard's historical forecast accuracy (MAPE) and directional accuracy against the naive baseline over the backtest window.
- **States:** populated only — this is a static/historical view, minimal state variation needed.

### 3.5 Data Sources & Assumptions Page
- **Purpose:** Full transparency — every data source, every assumption, one place.
- **Key elements:** A table of data sources with name, type, update frequency, and link; a separate list of stated assumptions (e.g. default inventory position, working-capital cost used in the decision layer).
- **States:** populated only.

## 4. Component Library / Style Guide
| Token | Value | Usage |
|---|---|---|
| Primary color | `#1F4B43` (deep teal-green) | Primary actions, "Buy" badge |
| Warning color | `#B8862E` (muted amber) | "Wait" badge |
| Accent color | `#7A3B69` (muted plum) | "Hedge" badge |
| Background | `#F7F5F0` (warm off-white) | App background — calm, non-clinical |
| Text — primary | `#1A1A1A` | Body copy |
| Font — heading | Inter, Semi-Bold | Headings, recommendation badges |
| Font — body | Inter, Regular | Body copy, explanations |
| Spacing scale | 4 / 8 / 16 / 24 / 32 px | Consistent layout rhythm |

*Color choice deliberately avoids typical "trading app" red/green urgency signaling — this is a considered procurement decision tool, not a live-trading interface, so the palette stays muted and confidence-inspiring rather than alarm-driven.*

## 5. Interaction Patterns
- Recommendation badges use color + icon + text label together (never color alone), so the action is unambiguous.
- Confidence bands on charts are always shown by default — never a toggle a user has to discover.
- Clicking any cited factor in the explanation panel opens the source in a new tab, never navigates away from the app.
- Stale data (if the pipeline hasn't refreshed) is always flagged visibly, never silently shown as current.

## 6. Accessibility
- Target WCAG 2.1 AA.
- Recommendation status is never conveyed by color alone (icon + text label always present).
- All charts include a text-equivalent summary (e.g. "Aluminium: 50th percentile forecast $3,150/t, range $2,950–$3,350") for screen readers.
- Minimum contrast ratio of 4.5:1 maintained across the muted color palette — verified during implementation since low-saturation palettes can drift below threshold.

## 7. Responsive / Platform Behavior
- Primary target is desktop/laptop (procurement analysts working at a desk), since this is the realistic usage context.
- Layout degrades gracefully to tablet width (two-column → single-column material cards) but mobile phone optimization is out of scope for this version.

## 8. Edge Cases & Error States
- Edge case: PVC forecast has thinner historical data than aluminium → the confidence band should visibly widen to reflect greater uncertainty, and the explanation panel should note the data limitation.
- Edge case: Regime classifier flags a "shock" period during the demo → the material card should visibly indicate elevated volatility, not just show a wider band silently.
- Error state: data pipeline hasn't run recently → dashboard shows the last cached forecast with a clear "last updated [date]" timestamp rather than failing to load.
- Error state: explanation generation fails for a given recommendation → the recommendation itself still displays, with the explanation panel showing a clear unavailable message rather than blocking the whole view.

## 9. Open Design Questions
- [ ] Should the "Hedge" recommendation visually differ enough from "Wait" that users won't confuse them at a glance — needs a usability check once badges are built.
- [ ] Does the demo need a "compare materials side by side" view, or is per-material drill-down sufficient for the judge walkthrough?
