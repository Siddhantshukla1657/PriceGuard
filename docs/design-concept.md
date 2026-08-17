# PriceGuard: design concept

## 1. Introduction

PriceGuard exists to compress a manual, subjective buying decision into one verdict a procurement manager can act on in the time it takes to glance at a screen. Everything in this concept serves that compression: the interface's job is not to show a model, it's to answer "buy, wait, or hedge" and let the reasoning wait one layer down for whoever wants it. That's Purpose — deciding what not to build is as much a design choice here as what to build. The forecast chart, the regime label, the factor attribution: none of it is the headline. The verdict is the headline, and everything else is evidence filed underneath it.

The second driving principle is Craft, specifically around honesty. PriceGuard's whole value proposition is that it's more trustworthy than a gut call, so nothing in the interface can imply more certainty than the model actually has. A confidence band that's wide because PVC has thin history has to look wide, not be squeezed to fit a tidy chart. A "Hedge" verdict born from a shock-regime classification has to visibly read as more urgent than a calm-regime "Wait." The interface's restraint is what makes its confidence claims believable.

## 2. Target audience

**The procurement manager, glancing between other tasks.** This person opens PriceGuard for ten seconds between calls, not to study it. They need the verdict, its confidence, and a one-line reason before they've fully sat down. Their failure mode is skimming past a low-confidence flag because it wasn't loud enough — so for this audience, the interface has to over-communicate uncertainty rather than trust them to notice a subtle cue.

**The category analyst, returning to verify.** This person opens PriceGuard specifically to check the model's work — comparing the current call against their own market read, checking the backtest, reading the factor attribution. They want depth, not a headline, and they'll distrust an interface that hides its reasoning behind too many taps. Their failure mode is the opposite of the manager's: friction getting to the evidence, not missing the verdict.

These two pull the layout in genuinely opposing directions — one wants a single number and out, the other wants to dig. The resolution is progressive disclosure (Simplicity: show the common path first, put depth one level deeper): the verdict card is legible with zero interaction, and every layer of evidence below it is one click away, never a separate page, never mandatory reading.

## 3. Design elements

### Color palette

The palette deliberately avoids trading-floor red/green urgency signaling, since PriceGuard is a considered procurement decision, not a live position to react to instantly.

| Role | Name | Hex | Notes |
|---|---|---|---|
| Buy verdict | Deep Teal | `#1F4B43` | Calm, confident — not a "go" green |
| Wait verdict | Muted Amber | `#B8862E` | Caution without alarm |
| Hedge verdict | Muted Plum | `#7A3B69` | Distinct from both; signals "different kind of action," not "worse than Wait" |
| Background | Warm Off-White | `#F7F5F0` | Non-clinical, reads as considered rather than sterile |
| Surface / card | White | `#FFFFFF` | Cards sit slightly lifted off the warm background |
| Border / divider | Warm Gray | `#DDD7CC` | Low-contrast structure, doesn't compete with content |
| Text — primary | Near-Black | `#1A1A1A` | Body copy, headlines |
| Text — secondary | Warm Gray-Brown | `#6B6459` | Metadata, timestamps, source labels |
| Data — upward movement | Slate Blue | `#3A5A7A` | Deliberately not green; a price going up isn't inherently "good" for a buyer |
| Data — downward movement | Rust | `#9C5A3C` | Deliberately not red, for the same reason — direction isn't verdict |
| Shock-regime alert | Amber-Red | `#C24E2E` | Reserved solely for the regime alert trace; the one place real urgency color is earned |

### Typography

- **Display (verdict headline, page titles):** Fraunces, a warm variable serif. Assigned specifically to the verdict word itself ("BUY" / "WAIT" / "HEDGE") — a serif at large size reads as considered and human rather than algorithmic, which matters when the whole point is that a person should trust this call. At display sizes, tracking tightens to roughly `-0.02em` per the size-specific type rule; leading stays tight, close to `1.0`.
- **UI / body:** Public Sans, an open-source grotesque built for clarity in dense civic/enterprise interfaces. Assigned to everything functional — labels, body copy, navigation — because it's engineered for legibility at small sizes under real reading conditions, not for personality. Body leading loosens to roughly `1.5` for comfortable scanning.
- **Data / figures:** IBM Plex Mono. Assigned specifically to price numbers and percentages, so digits align in fixed-width columns wherever forecasts, backtest results, or thresholds are compared side by side — a practical reason (tabular alignment), not a stylistic one.

### Iconography

A small set from Lucide (open-source, consistent stroke weight), built from one shared rule: 1.5px stroke, no fill, 20px default size. Limited to: `TrendingUp` / `TrendingDown` (price direction), `AlertTriangle` (shock regime), `Info` (explanation trigger), `ChevronDown` (disclosure expand), `ExternalLink` (citation), `RefreshCw` (data refresh), and the three nav icons (`LayoutGrid` for overview, `LineChart` for material detail, `FileText` for sources). Nothing decorative — every icon maps to exactly one recurring action or state.

## 4. Layout and navigation

### Grid structure

A 12-column grid. A fixed-width left sidebar (not part of the column count, ~240px) holds primary navigation; the 12-column area starts to its right.

```
┌──────────┬────────────────────────────────────────────────┐
│          │  Aluminium          [Verdict: BUY]  ●calm       │
│  Price   │  ┌──────────────────────────────────────────┐  │
│  Guard   │  │                                            │  │
│          │  │        confidence-band forecast chart      │  │
│ Overview │  │        (cols 3–10)                          │  │
│ Aluminium│  │                                            │  │
│ PVC      │  └──────────────────────────────────────────┘  │
│ Sources  │  ┌────────────────┐  ┌────────────────────┐    │
│          │  │ Verdict card   │  │ Why this call?  ▾   │    │
│          │  │ (cols 3–6)     │  │ (cols 7–10)         │    │
│          │  └────────────────┘  └────────────────────┘    │
└──────────┴────────────────────────────────────────────────┘
```

The verdict card and the "Why this call?" disclosure sit side by side at equal visual weight rather than one nested under the other — this is the progressive-disclosure resolution from Section 2, made spatial: the manager reads the left card and leaves, the analyst opens the right one and stays.

### Interactive elements

**Verdict Card.** The one earned hero moment in the app — Purpose says spend the drama budget where it pays off, and this is the single judgment everything else supports. Built as a shadcn/ui Card as the structural base, with Magic UI's **Border Beam** applied conditionally: the beam only traces the card's border when the regime classifier flags "shock." In a calm regime the card is static — no beam, no motion, nothing to imply urgency that isn't real. This is a restraint choice as much as a design one: the effect exists to be rare.

**Confidence-Band Forecast Chart.** A custom Recharts area chart (charts are data-specific, not a components-library pick), showing the p10–p90 band around the p50 line. On load, the band's width animates in from zero to its actual computed spread — a hand-rolled spring, not a components-library effect, because the motion has to be driven by the model's real uncertainty value, not a fixed effect.

**"Why this call?" Disclosure.** Motion Primitives' **Disclosure** component — its home turf is exactly this: application UI, restrained expand/collapse, not a marketing reveal. Clicking it expands the top 2–3 attributed factors with their weight and citation, without navigating away from the verdict (Wayfinding: never make the analyst leave the screen to get the evidence for what they're looking at).

## 5. Features

### Animations

- **Verdict card entrance:** critically damped (damping 1.0, response 0.35), fade + slight scale from 98%→100%. No bounce — this is data arriving, not something the user flicked into place.
- **Confidence band reveal:** hand-rolled spring (damping 1.0, response 0.4) interpolating band width from 0 to the model's actual p10–p90 spread on data load. Because there's no Framer Motion dependency in this build target, this is implemented as a `requestAnimationFrame` loop reading a live spring value, per the CSS/JS fallback path for gesture-adjacent motion without a motion library.
- **Border Beam (shock regime only):** a continuous, slow trace (one full loop per ~6 seconds, deliberately slower than the "avoid near one-cycle-per-five-seconds" flicker-inducing threshold) using the amber-red alert color. This is the single exception to the "nothing loops" rule in the interface, and it's earned specifically because it corresponds to a real, current model state — it disappears the moment the regime returns to calm.
- **Price number ticker:** on data refresh, the displayed price counts from its old value to the new one over ~600ms, ease-out, not a spring (it's not gesture-interruptible, just a value change worth marking).
- **Reduced motion:** all of the above degrade to instant value changes plus opacity cross-fades — the border beam becomes a static amber border rather than disappearing entirely, since the alert information itself still needs to reach the user; the confidence band appears at full width immediately rather than animating in.

### Personalization

Personalization here means real control over the decision inputs, not a theme picker (Agency: control over what actually matters, not cosmetic choice). The analyst persona can adjust the inventory-position and working-capital-cost assumptions that feed the Decision Engine directly from the sidebar — every verdict recalculates live against their actual numbers rather than a fixed demo default. Each user can also set which material (Aluminium or PVC) opens by default, since in practice one person typically owns one material's buying decisions.

## 6. Testing and iteration

The known weakness is the manager persona's failure mode from Section 2: skimming past a low-confidence or shock-regime signal because it wasn't loud enough during a ten-second glance. The test plan is built directly around that: a "five-second glance test" — show the verdict card for five seconds, take it away, and ask what the person would actually do — run specifically during a simulated interruption (a phone buzzing, a second task running), not a clean-desk lab condition, since that's the real context this tool gets used in. If testers can't recall the confidence level or notice a shock alert after five seconds under realistic distraction, the card's hierarchy needs rework before anything else ships.

A lightweight feedback mechanism lives in the verdict card itself — a single "Was this call useful?" thumbs control, logged against the specific recommendation ID, so pattern of disagreement (not just aggregate sentiment) can be reviewed later.

## 7. Launch strategy

This is a student hackathon submission, not a funded product — the "launch" is the judge demo and the 1–3 minute submission video, so the strategy is scaled to that. The video should open on the Verdict Card itself within the first few seconds, not on a title slide or an architecture diagram — judges watch many submissions back to back, and the card is the one screen that explains the whole product's value without narration. The live demo (if presented) should be run locally rather than on a free hosting tier, so there's zero risk of a cold-start delay undercutting the "ten-second glance" pitch in front of the room.
