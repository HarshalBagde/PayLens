# PayLens

## See where your salary goes.

PayLens estimates annual and monthly take-home pay from a gross Italian salary (RAL). It models the 2026 statutory tax rules for a standard private-sector employee based in Milan, Lombardy — and shows every deduction step explicitly, so nothing is hidden.

[![Tests](https://img.shields.io/badge/tests-240%20passed-brightgreen)](./src/tests/salaryCalculator.test.ts)
[![TypeScript](https://img.shields.io/badge/typescript-strict-blue)](./tsconfig.json)
[![Tax Year](https://img.shields.io/badge/tax%20rules-Italy%202026-blueviolet)](./TAX_AUDIT.md)

---

## Live Demo

> **[LIVE_DEMO_URL_HERE](LIVE_DEMO_URL_HERE)**

---

## What does PayLens do?

Enter a gross annual salary (RAL). PayLens calculates:

```
Gross Annual Salary (RAL)
  │
  ├─ 1. Employee social security (INPS)
  │       9.19% base FPLD rate; +1% on income above €56,224 up to the €122,295 cap
  │
  ▼
Taxable Income = RAL − INPS
  │
  ├─ 2. Gross IRPEF (national income tax)
  │       23% on income up to €28,000
  │       33% on income from €28,001 to €50,000
  │       43% on income above €50,000
  │
  ├─ 3. Art. 13 TUIR employment tax credit  (reduces IRPEF)
  │       Phased formula; zero above €50,000
  │
  ├─ 4. Cuneo fiscale relief (Law 207/2024)  (reduces IRPEF)
  │       Income ≤ €20,000 → somma aggiuntiva esente (7.1% / 5.3% / 4.8% tiers)
  │       Income €20,001–€40,000 → additional deduction (€1,000 tapering to €0)
  │
  ▼
Net IRPEF = max(0, Gross IRPEF − credits)
  │
  ├─ 5. Lombardy regional surcharge
  │       1.23% (≤€15k) · 1.58% (€15k–€28k) · 1.72% (€28k–€50k) · 1.73% (>€50k)
  │
  ├─ 6. Milan municipal surcharge
  │       0.80% flat on taxable income; exempt if taxable income ≤ €23,000
  │
  ▼
Total Deductions = INPS + Net IRPEF + Regional + Municipal
Estimated Annual Net  = RAL − Total Deductions
Estimated Monthly Net = Annual Net ÷ 12
```

---

## Who is it for?

- **Employees** comparing job offers and wanting to understand what a stated RAL actually means in monthly pay.
- **Job candidates** who receive an offer in gross terms and need a quick sanity check.
- **HR and product teams** exploring how to make compensation more transparent.
- Anyone curious about how Italian payroll taxes are structured.

PayLens is not an official payroll system. It does not replace a payslip or a qualified tax advisor.

---

## Benchmark scenario

To keep the model precise without overcomplicating the interface, PayLens assumes a single fixed scenario:

| Parameter | Value |
|---|---|
| Location | Milan (Comune di Milano), Lombardy |
| Currency | EUR (€) |
| Tax year | 2026 |
| Contract | Permanent full-time private-sector employee (*tempo indeterminato*, CCNL industry / services) |
| Pension fund | Standard FPLD (AGO / INPS) |
| Work period | Full tax year (365 days) |
| Family status | Single, no dependants |
| Other income | None |
| Special regimes | None (standard IRPEF; no *impatriati* or *forfettario*) |

For a complete list of what is included and excluded, see [ASSUMPTIONS.md](./ASSUMPTIONS.md).

---

## Quick Start

### Prerequisites

- Node.js
- npm

No specific version constraint is declared; use a current LTS release of Node.

### Install and run

```bash
# Clone the repository
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd paylens

# Install dependencies
npm install

# Start the local dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Run tests

```bash
npm test
```

240 unit tests covering benchmark scenarios, exact threshold boundaries, and mathematical invariants.

### Type-check

```bash
npx tsc --noEmit
```

### Lint

```bash
npm run lint
```

### Production build

```bash
npm run build
```

Output is in `dist/`.

---

## Project structure

```
paylens/
├── src/
│   ├── components/
│   │   ├── calculator/
│   │   │   └── SalaryInput.tsx         # Input field, preset chips, validation
│   │   ├── results/
│   │   │   ├── SalarySummary.tsx       # Monthly and annual take-home hero card
│   │   │   └── SalaryBreakdown.tsx     # Step-by-step deduction narrative
│   │   └── information/
│   │       ├── Assumptions.tsx         # Collapsible benchmark profile
│   │       └── Methodology.tsx         # Collapsible statutory references
│   ├── config/
│   │   └── taxRules.ts                 # ⚠ FROZEN — all 2026 tax constants
│   ├── lib/
│   │   └── salaryCalculator.ts         # ⚠ FROZEN — calculation engine
│   ├── tests/
│   │   └── salaryCalculator.test.ts    # ⚠ FROZEN — 240 regression tests
│   ├── types/
│   │   └── salary.ts                   # TypeScript domain interfaces
│   ├── App.tsx                         # App shell and state
│   ├── index.css                       # Design system
│   └── main.tsx                        # Entry point
├── scripts/
│   └── generateExamples.ts             # Regenerates CALCULATION_EXAMPLES.md tables
├── .agents/
│   ├── rules/ponytail.md               # Always-on Ponytail coding guidelines
│   └── skills/ponytail/SKILL.md        # Ponytail on-demand skill
├── AGENTS.md                           # Engineering conventions and tax-engine freeze rules
├── ASSUMPTIONS.md                      # Benchmark profile and exclusions
├── TAX_AUDIT.md                        # Full legal audit record with statutory citations
├── CALCULATION_EXAMPLES.md             # Step-by-step verification tables (€20k–€120k)
├── package.json                        # Dependencies and scripts
├── tsconfig.json                       # TypeScript project references
└── vite.config.ts                      # Vite + Tailwind + Vitest config
```

---

## Tax rules and calculation engine

All tax constants live in [`src/config/taxRules.ts`](./src/config/taxRules.ts). Every constant is documented with its statutory source.

The calculation logic lives in [`src/lib/salaryCalculator.ts`](./src/lib/salaryCalculator.ts). It is a pure function — no side effects, no global state — that takes a gross salary and returns a `SalaryCalculationResult` object. UI components only read from this result; they do not contain any tax logic.

These two files, the test suite, and the two audit documents (`TAX_AUDIT.md`, `CALCULATION_EXAMPLES.md`) are **frozen**. They represent a completed, audited implementation of the 2026 Italian statutory rules. Any future change requires an explicit review — see `AGENTS.md` for the protocol.

---

## 2026 tax rules at a glance

| Rule | Rate / threshold | Authority |
|---|---|---|
| IRPEF bracket 1 | 23% on income ≤ €28,000 | Law 199/2025, Budget Law 2026 |
| IRPEF bracket 2 | 33% on income €28,001–€50,000 | Law 199/2025 |
| IRPEF bracket 3 | 43% on income > €50,000 | Law 199/2025 |
| INPS base rate | 9.19% (standard FPLD) | INPS Circolare n. 6/2026 |
| INPS supplement | +1% on income portion > €56,224 | INPS Circolare n. 6/2026 |
| INPS cap | €122,295 | INPS Circolare n. 6/2026 |
| Art. 13 employment credit | Fixed €1,955 at ≤€15k, phased to €0 at €50k | Art. 13 TUIR |
| Cuneo fiscale (≤ €20k) | 7.1% / 5.3% / 4.8% tiers | Law 207/2024, Art. 1 c.4 |
| Cuneo fiscale (€20k–€40k) | €1,000 tapering to €0 at €40k | Law 207/2024, Art. 1 c.7 |
| Lombardy regional tax | Progressive 1.23% → 1.73% | Dipartimento delle Finanze |
| Milan municipal tax | 0.80% flat; exempt if taxable income ≤ €23,000 | Comune di Milano delibera 46/2020 |

Full citations, methodology notes, and audited edge cases: [TAX_AUDIT.md](./TAX_AUDIT.md)  
Verified step-by-step outputs for benchmark salaries: [CALCULATION_EXAMPLES.md](./CALCULATION_EXAMPLES.md)

---

## Testing

The 240 tests in [`src/tests/salaryCalculator.test.ts`](./src/tests/salaryCalculator.test.ts) cover:

- **Benchmark salaries:** €20k, €28k, €30k, €40k, €50k, €75k, €120k — each field verified against hand-calculated expected values.
- **Exact threshold boundaries:** every bracket edge for IRPEF, INPS, Art. 13, cuneo fiscale, and the Milan municipal exemption.
- **Mathematical invariants:** `net < gross`, `deductions > 0`, `monthly = annual / 12`, net IRPEF is non-negative, cuneo fiscale tiers are mutually exclusive.
- **Input validation:** empty, zero, negative, and very large values; decimal and comma formatting.

```bash
npm test
```

All 240 tests must remain green before any change to the protected tax engine files.

---

## Engineering notes

**Separation of concerns:** UI components never contain tax formulas. They receive a pre-computed `SalaryCalculationResult` and format it for display.

**Dependencies:** Two runtime dependencies (`react`, `react-dom`). This is the minimum for a React application.

**Ponytail:** The project follows the [Ponytail](https://github.com/DietrichGebert/ponytail) coding convention — a YAGNI-driven approach that favours native platform features and minimal new code. The tax engine is explicitly exempt from Ponytail compression: in financial software, explicit and auditable is preferable to concise.

---

## Limitations

PayLens is a prototype for a defined benchmark scenario. Actual take-home pay may differ due to:

- Sector-specific CCNL funds or supplemental healthcare contributions
- 13th / 14th month disbursement timing
- Variable pay, bonuses, or corporate welfare benefits (*premi di risultato*, *fringe benefits*)
- Individual deductions (dependants, medical expenses, mortgage interest)
- Severance (TFR), which accrues separately and is not part of monthly net pay
- Special tax regimes (e.g. *impatriati* relief, *regime forfettario*)

PayLens does not provide official tax, legal, or payroll advice.

---

## Repository metadata

**Suggested GitHub description:** `Transparent Italian salary take-home estimator for a standard Milan employment scenario (2026 tax rules).`

**Suggested topics:** `react` · `typescript` · `vite` · `tailwindcss` · `salary-calculator` · `payroll` · `italy` · `irpef` · `hr-tech` · `milan`
