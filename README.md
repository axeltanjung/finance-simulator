# Finance Decision Simulator

A Monte Carlo-powered personal finance decision simulator. This is **not** a budgeting app — it helps you answer questions like *"When can I afford a house?"*, *"Is my spending sustainable?"*, and *"How sensitive is my future to income or expense changes?"*

## Quick Start

```bash
cd finance-simulator
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Tech Stack

| Layer    | Technology                |
| -------- | ------------------------- |
| Frontend | React 18                  |
| Styling  | Tailwind CSS 3            |
| Charts   | Recharts 2                |
| Build    | Vite 5                    |

No backend required — all computation runs client-side.

## Features

### Decision Engine

- **Savings projection** — deterministic monthly model with compounding income growth and inflation
- **House affordability** — tracks both down payment accumulation and mortgage-to-income ratio (28% rule, 30-year fixed annuity formula)
- **Emergency fund** — adaptive recommendation (3–12 months) based on selected risk level

### Monte Carlo Simulation

Runs **1,000 simulations** per configuration. Each simulation randomizes:

- Income growth (normal distribution via Box-Muller transform)
- Expense fluctuation with occasional shocks (10–40% spikes)
- Volatility scaled by risk level (low: 2%, medium: 5%, high: 10%)

Outputs: success probability, median time-to-goal, percentile distribution (P10–P90), and 10 sample trajectory paths.

### Sensitivity Analysis

Varies four key parameters from -20% to +20% in 10% steps:

- Monthly income
- Monthly expenses
- Current savings
- Inflation rate

Each variation point runs 200 Monte Carlo simulations (5 variations x 4 factors = 4,000 total sims).

### Scenario Comparison

Four built-in presets plus custom scenarios:

| Preset            | Description                                |
| ----------------- | ------------------------------------------ |
| Current Lifestyle | Your current parameters as-is              |
| Aggressive Saving | Expenses reduced by 30%                    |
| High-Risk Growth  | 10% income growth, high risk level         |
| Conservative      | Low risk, 2% growth, 3.5% inflation        |

Each scenario runs a full Monte Carlo and displays probability, timeline, and median savings in a comparison table and bar chart.

### Auto-Generated Insights

All insights are computed, not hardcoded. The engine evaluates:

- Savings rate adequacy (vs. 20% benchmark)
- Goal probability and timeline
- Expense sensitivity impact (e.g., *"Cutting expenses by 10% boosts success by X points"*)
- Income sensitivity impact
- Emergency fund coverage gap
- Expense-to-income sustainability ratio

## UI Layout

```
+------------------+--------------------------------------------+
|                  |  [Overview]  [Simulation]  [Scenarios]      |
|   Parameters     +--------------------------------------------+
|   (left panel)   |                                            |
|                  |  Metric Cards (4x)                         |
|   - Income       |                                            |
|   - Expenses     |  Tab Content:                              |
|   - Savings      |    Overview   -> Savings chart + Insights  |
|   - House Price  |    Simulation -> MC histograms + Paths +   |
|   - Rates        |                  Sensitivity chart          |
|   - Risk Level   |    Scenarios  -> Presets + Comparison       |
|                  |                                            |
+------------------+--------------------------------------------+
```

## Project Structure

```
finance-simulator/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx                  # React entry point
    ├── index.css                 # Tailwind directives + custom slider styles
    ├── App.jsx                   # Root component, state management, tab routing
    ├── engine.js                 # All simulation logic
    └── components/
        ├── InputPanel.jsx        # Left sidebar with sliders and risk selector
        ├── MetricsCards.jsx      # 4 KPI cards (time, probability, fund, surplus)
        ├── Charts.jsx            # SavingsChart, MonteCarloChart, SensitivityChart
        ├── InsightPanel.jsx      # Rendered list of computed insights
        └── ScenarioPanel.jsx     # Preset buttons, custom add, comparison table/chart
```

## Key Formulas

**Savings accumulation:**
```
Savings(t) = Savings(t-1) + Income(t) - Expenses(t)
```

**Monthly mortgage payment (annuity):**
```
PMT = L * [r(1+r)^n] / [(1+r)^n - 1]
  where L = loan amount, r = monthly rate, n = 360 months
```

**Goal condition:**
```
Savings >= DownPayment  AND  MortgagePayment <= Income * 0.28
```

**Random normal (Box-Muller):**
```
Z = mean + std * sqrt(-2 * ln(U1)) * cos(2 * pi * U2)
```

## Scripts

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start dev server (port 5173) |
| `npm run build`   | Production build to `dist/`  |
| `npm run preview` | Preview production build     |

## License

MIT
