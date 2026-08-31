# PayLens

### See where your salary goes.

[→ Live Demo](https://paylens-silk.vercel.app) · [→ GitHub Repository](https://github.com/HarshalBagde/PayLens)

PayLens is an open, transparent salary estimation tool that calculates estimated monthly and annual take-home pay from an Italian gross annual salary (**RAL** — *Reddito Annuo Lordo*). It models the audited **2026 statutory tax rules** for a standard private-sector employee based in **Milan (Lombardy)**, presenting every statutory deduction step explicitly so nothing is hidden.

[![Live Demo](https://img.shields.io/badge/demo-paylens--silk.vercel.app-brightgreen)](https://paylens-silk.vercel.app)
[![Tests](https://img.shields.io/badge/tests-240%20passed-brightgreen)](./src/tests/salaryCalculator.test.ts)
[![TypeScript](https://img.shields.io/badge/typescript-strict-blue)](./tsconfig.json)
[![Tax Year](https://img.shields.io/badge/tax%20rules-Italy%202026-blueviolet)](./TAX_AUDIT.md)

---

## Live vs. Local Usage

### Use the Live Version (No Installation Required)

Open **[https://paylens-silk.vercel.app](https://paylens-silk.vercel.app)** in any web browser.

You do **not** need:
- Node.js or local dev servers
- Any backend or database
- Any API keys or `.env` configuration
- Any special environment setup

The production web app is deployed and fully operational on Vercel.

---

## What Problem Does PayLens Solve?

In Italy, translating a contractual gross annual salary (RAL) into actual take-home pay is notoriously confusing. Payslips (*buste paga*) combine multi-tiered INPS contributions, progressive 3-bracket IRPEF, phased employment tax credits (*Art. 13 TUIR*), cuneo fiscale relief (*Law 207/2024*), and regional/municipal surcharges.

Most online salary calculators provide opaque numbers or outdated rulesets without explaining the math. **PayLens provides full transparency**:
- **Input:** Gross Annual Salary (RAL) in EUR (e.g. `€40,000`).
- **Output:** Estimated monthly net take-home (12 payments), annual net total, effective tax/deduction rate, and a sequential, step-by-step breakdown explaining where every euro goes.

---

## High-Level Calculation Flow

PayLens computes take-home pay through a pure, 12-step calculation engine:

```
Gross Annual Salary (RAL)
        ↓
Employee INPS Contributions (9.19% standard FPLD + 1% above €56,224 up to €122,295 cap)
        ↓
Taxable Income (Reddito Imponibile = RAL − INPS)
        ↓
Progressive Gross IRPEF (23% ≤€28k · 33% €28k–€50k · 43% >€50k)
        ↓
Employment Tax Credits & Cuneo Fiscale Relief
  ├─ Art. 13 TUIR employment credit (phased out to €0 at €50k)
  ├─ Cuneo Fiscale (≤€20k): statutory low-income benefit (7.1% / 5.3% / 4.8%)
  └─ Cuneo Fiscale (€20k–€40k): additional employment deduction (€1,000 tapering to €0)
        ↓
Net National IRPEF = max(0, Gross IRPEF − Statutory Credits)
        ↓
Lombardy Regional Surcharge (Progressive 1.23% / 1.58% / 1.72% / 1.73%)
        ↓
Milan Municipal Surcharge (0.80% flat; fully exempt if Taxable Income ≤ €23,000)
        ↓
Total Deductions = INPS + Net IRPEF + Regional + Municipal
        ↓
Estimated Annual Net Salary = RAL − Total Deductions
        ↓
Estimated Monthly Net Salary = Annual Net ÷ 12
```

> **Disclaimer:** PayLens is an independent transparency tool providing educational estimates for standard employment scenarios. It does not constitute official tax, legal, or personalized payroll advice.

---

## Benchmark Scope & Assumptions

To ensure mathematical precision without cluttering the interface, this prototype models a defined standard benchmark:

| Parameter | Benchmark Scope |
|---|---|
| **Location** | Milan (*Comune di Milano*), Lombardy region, Italy |
| **Currency** | EUR (€) |
| **Tax Year** | 2026 statutory rules |
| **Contract** | Permanent full-time private-sector employee (*tempo indeterminato*, CCNL industry / services) |
| **Pension Scheme** | Standard FPLD (*Fondo Pensioni Lavoratori Dipendenti / AGO*) |
| **Work Period** | Full tax year (365 days) |
| **Family Status** | Single employee, no dependants (no spouse/child tax credits) |
| **Other Income** | None (RAL equals total employment income / *reddito complessivo*) |
| **Special Regimes** | Standard ordinary IRPEF (no *regime forfettario* or *impatriati* tax relief) |

For a complete breakdown of included factors and exclusions, see [ASSUMPTIONS.md](./ASSUMPTIONS.md).

---

## Quick Start (Run Locally)

### Prerequisites
- Node.js (v18+ recommended)
- npm

### 1. Clone and Install
```bash
# Clone the repository
git clone https://github.com/HarshalBagde/PayLens.git
cd PayLens

# Install dependencies
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Vite will start the local dev server and output the local URL (typically `http://localhost:5173/`).

### 3. Run Automated Tests
```bash
npm test
```
Executes the Vitest test suite (**240 / 240 passing unit and boundary tests**).

### 4. Code Quality & Type Checks
```bash
# Run linter (Oxlint)
npm run lint

# Run TypeScript type checker
npx tsc --noEmit
```

### 5. Create Production Build
```bash
npm run build
```
Generates an optimized production bundle in the `dist/` directory.

---

## Project Structure

```text
paylens/
├── src/
│   ├── components/
│   │   ├── calculator/
│   │   │   └── SalaryInput.tsx         # Accessible input, preset chips, validation
│   │   ├── results/
│   │   │   ├── SalarySummary.tsx       # Monthly & annual take-home hero card
│   │   │   └── SalaryBreakdown.tsx     # Sequential 3-step deduction breakdown
│   │   └── information/
│   │       ├── Assumptions.tsx         # Collapsible benchmark profile drawer
│   │       └── Methodology.tsx         # Collapsible statutory references drawer
│   ├── config/
│   │   └── taxRules.ts                 # ⚠ FROZEN — 2026 statutory rates, brackets & thresholds
│   ├── lib/
│   │   └── salaryCalculator.ts         # ⚠ FROZEN — 12-step pure calculation engine
│   ├── tests/
│   │   └── salaryCalculator.test.ts    # ⚠ FROZEN — 240 regression & boundary tests
│   ├── types/
│   │   └── salary.ts                   # TypeScript domain interfaces
│   ├── App.tsx                         # Main app shell & calculation state
│   ├── index.css                       # Editorial European design system
│   └── main.tsx                        # React 19 entry point
├── scripts/
│   └── generateExamples.ts             # CLI script to verify benchmark outputs
├── public/
│   └── favicon.svg                     # Brand favicon
├── .agents/
│   ├── rules/ponytail.md               # Always-on Ponytail minimalist coding guidelines
│   └── skills/ponytail/SKILL.md        # Ponytail skill specification
├── AGENTS.md                           # Engineering conventions & tax freeze rules
├── ASSUMPTIONS.md                      # Comprehensive benchmark assumptions & exclusions
├── TAX_AUDIT.md                        # Full legal audit record with statutory citations
├── CALCULATION_EXAMPLES.md             # Verified step-by-step tables (€20k–€120k RAL)
├── package.json                        # Dependencies and scripts
├── tsconfig.json                       # Root TypeScript config
└── vite.config.ts                      # Vite + Tailwind CSS v4 + Vitest config
```

---

## Tax Engine & Verified References

All tax parameters and calculation routines are isolated in dedicated domain files:

- [`src/config/taxRules.ts`](./src/config/taxRules.ts): Isolated tax constants with statutory citations (*Budget Law 2026 No. 199/2025, INPS Circolare n. 6/2026, Law 207/2024, Art. 13 TUIR*).
- [`src/lib/salaryCalculator.ts`](./src/lib/salaryCalculator.ts): Pure calculation engine — takes a gross salary number and returns a fully detailed `SalaryCalculationResult`. Zero UI coupling.
- [`src/tests/salaryCalculator.test.ts`](./src/tests/salaryCalculator.test.ts): 240 automated regression tests verifying benchmark salaries, exact bracket thresholds, and mathematical invariants.
- [`TAX_AUDIT.md`](./TAX_AUDIT.md): Systematic audit document recording legal citations and verified formulas.
- [`CALCULATION_EXAMPLES.md`](./CALCULATION_EXAMPLES.md): Step-by-step reference tables for benchmark salaries (€20k to €120k).

---

## 2026 Tax Rules Summary Table

| Rule | Rate / Threshold (2026) | Statutory Authority | Status |
|---|---|---|---|
| **IRPEF Bracket 1** | 23% on income up to €28,000 | Law No. 199/2025 (Budget Law 2026) | Audited & Verified |
| **IRPEF Bracket 2** | 33% on income €28,001–€50,000 | Law No. 199/2025 | Audited & Verified |
| **IRPEF Bracket 3** | 43% on income above €50,000 | Law No. 199/2025 | Audited & Verified |
| **INPS Base Rate** | 9.19% (standard FPLD employee share) | INPS Circolare n. 6/2026 | Audited & Verified |
| **INPS 1% Supplement** | +1% on income portion > €56,224 | INPS Circolare n. 6/2026 | Audited & Verified |
| **INPS Contribution Cap** | €122,295 maximum taxable cap | INPS Circolare n. 6/2026 | Audited & Verified |
| **Art. 13 Employment Credit** | Fixed €1,955 (≤€15k), phased to €0 at €50k | Art. 13, TUIR | Audited & Verified |
| **Cuneo Fiscale (≤€20k)** | 7.1% (≤€8.5k) / 5.3% (€8.5k–€15k) / 4.8% (€15k–€20k) | Law No. 207/2024, Art. 1 c.4 | Audited & Verified |
| **Cuneo Fiscale (€20k–€40k)**| Fixed €1,000 (€20k–€32k), linear taper to €0 at €40k | Law No. 207/2024, Art. 1 c.7 | Audited & Verified |
| **Lombardy Regional Tax** | Progressive: 1.23% (≤15k) / 1.58% (15k–28k) / 1.72% (28k–50k) / 1.73% (>50k) | Dipartimento delle Finanze | Audited & Verified |
| **Milan Municipal Tax** | 0.80% flat; exempt if taxable income ≤ €23,000 | Comune di Milano delibera n. 46/2020 | Audited & Verified |

---

## Engineering Philosophy & Ponytail Compliance

- **Minimalist Architecture:** Follows the [Ponytail](https://github.com/DietrichGebert/ponytail) coding convention (*"The best code is the code you never wrote"*). Uses standard TypeScript/JavaScript built-ins, native HTML/CSS features, and avoids unnecessary abstractions.
- **Zero Bloat:** Exactly two runtime dependencies (`react`, `react-dom`).
- **Strict Separation of Concerns:** UI components contain zero tax formulas and strictly consume calculation results.
- **Auditable Tax Logic:** Financial domain logic is intentionally explicit and protected against uncontrolled simplification.

---

## Limitations

PayLens provides estimates for the standard benchmark profile. Actual take-home pay on an official payslip (*busta paga*) may differ due to:
- Sector-specific CCNL funds or supplementary healthcare (*assistenza sanitaria integrativa*)
- 13th / 14th month disbursement timing adjustments
- Variable pay, overtime, production bonuses (*premi di risultato* taxed at 1%), or corporate welfare
- Personal tax deductions (dependants, mortgage interest, medical expenses, home renovations)
- Severance pay (TFR), which is accrued separately by the employer and is not part of net monthly salary
- Special tax regimes (e.g. *impatriati* relief, *regime forfettario*)
