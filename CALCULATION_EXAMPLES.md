# CALCULATION_EXAMPLES.md
## PayLens — 2026 Verified Examples

**Profile:** Standard permanent private-sector employee, resident in Milan (Lombardy).
No dependants. No special tax regimes. Full year of employment assumed.

**Tax rules applied:**
- IRPEF: progressive 23% / 33% / 43% (Law No. 199/2025, Budget Law 2026)
- INPS: 9.19% base + 1% above €56,224, ceiling €122,295 (INPS Circ. n. 6/2026)
- Art. 13 employment tax credit (TUIR)
- Cuneo fiscale — low-income benefit ≤ €20,000 (Law 207/2024, Art. 1 c.4)
- Cuneo fiscale — additional deduction €20,001–€40,000 (Law 207/2024, Art. 1 c.7) based on modeled gross / total income
- Lombardy regional surcharge: progressive 1.23% (≤15k) / 1.58% (15k–28k) / 1.72% (28k–50k) / 1.73% (>50k)
- Milan municipal surcharge: 0.80%, exempt if taxable income ≤ €23,000

> [!IMPORTANT]
> All figures are estimates for a simplified standard scenario. The trattamento integrativo (ex Bonus Renzi) is not included — see ASSUMPTIONS.md for the exclusion rationale. Actual payslips may differ due to CCNL rules, proration, or other deductions.

---

## RAL €20,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €20,000.00 | User input |
| Employee INPS Contributions | −€1,838.00 | 9.19% × €20,000 |
| Taxable Income | €18,162.00 | €20,000 − €1,838 |
| Gross IRPEF | −€4,177.26 | 23% × €18,162 |
| Art. 13 Employment Tax Credit | +€2,810.56 | €1,910 + €1,190 × [(28k−18,162)/13k] |
| **Cuneo Fiscale — Low-Income Benefit** | **+€960.00** | 4.8% × €20,000 (Law 207/2024, Art. 1 c.4) |
| Net IRPEF | −€406.70 | max(0, 4,177.26 − 2,810.56 − 960.00) |
| Lombardy Regional Surcharge | −€234.46 | Progressive 1.23%/1.58% on €18,162 |
| Milan Municipal Surcharge | **−€0.00** | **Exempt** (taxable income €18,162 ≤ €23,000) |
| **Total Deductions** | **−€2,479.16** | INPS + net IRPEF + regional + municipal |
| **Estimated Annual Net** | **€17,520.84** | €20,000 − €2,479.16 |
| **Estimated Monthly Net** | **€1,460.07** | €17,520.84 ÷ 12 |

> *Simplified estimate. The trattamento integrativo and low-income cuneo fiscale benefit interact at these income levels in ways that require a full multi-pass payroll calculation. This figure is directionally accurate but should not be used for official payroll purposes.*

---

## RAL €28,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €28,000.00 | User input |
| Employee INPS Contributions | −€2,573.20 | 9.19% × €28,000 |
| Taxable Income | €25,426.80 | €28,000 − €2,573.20 |
| Gross IRPEF | −€5,848.16 | 23% × €25,426.80 |
| Art. 13 Employment Tax Credit | +€2,145.55 | €1,910 + €1,190 × [(28k−25,426.80)/13k] |
| **Cuneo Fiscale — Additional Deduction** | **+€1,000.00** | Fixed €1,000 (gross income €20,001–€32,000) |
| Net IRPEF | −€2,702.62 | max(0, 5,848.16 − 2,145.55 − 1,000.00) |
| Lombardy Regional Surcharge | −€349.24 | Progressive 1.23%/1.58% on €25,426.80 |
| Milan Municipal Surcharge | −€203.41 | 0.80% × €25,426.80 (above €23,000 threshold) |
| **Total Deductions** | **−€5,828.48** | |
| **Estimated Annual Net** | **€22,171.52** | |
| **Estimated Monthly Net** | **€1,847.63** | |

---

## RAL €30,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €30,000.00 | User input |
| Employee INPS Contributions | −€2,757.00 | 9.19% × €30,000 |
| Taxable Income | €27,243.00 | €30,000 − €2,757 |
| Gross IRPEF | −€6,265.89 | 23% × €27,243 |
| Art. 13 Employment Tax Credit | +€1,979.29 | €1,910 + €1,190 × [(28k−27,243)/13k] |
| **Cuneo Fiscale — Additional Deduction** | **+€1,000.00** | Fixed €1,000 (gross income €20,001–€32,000) |
| Net IRPEF | −€3,286.60 | max(0, 6,265.89 − 1,979.29 − 1,000.00) |
| Lombardy Regional Surcharge | −€377.94 | Progressive on €27,243 |
| Milan Municipal Surcharge | −€217.94 | 0.80% × €27,243 |
| **Total Deductions** | **−€6,639.48** | |
| **Estimated Annual Net** | **€23,360.52** | |
| **Estimated Monthly Net** | **€1,946.71** | |

---

## RAL €40,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €40,000.00 | User input |
| Employee INPS Contributions | −€3,676.00 | 9.19% × €40,000 |
| Taxable Income | €36,324.00 | €40,000 − €3,676 |
| Gross IRPEF | −€9,186.92 | 23% × €28,000 + 33% × (€36,324 − €28,000) |
| Art. 13 Employment Tax Credit | +€1,187.33 | €1,910 × [(50k−36,324)/22k] |
| Cuneo Fiscale — Additional Deduction | +€0.00 | RAL = €40,000 (tapered to €0 at €40,000 ceiling) |
| Net IRPEF | −€7,999.59 | max(0, 9,186.92 − 1,187.33 − 0) |
| Lombardy Regional Surcharge | −€533.07 | Progressive on €36,324 (1.23%, 1.58%, 1.72%) |
| Milan Municipal Surcharge | −€290.59 | 0.80% × €36,324 |
| **Total Deductions** | **−€12,499.26** | |
| **Estimated Annual Net** | **€27,500.74** | |
| **Estimated Monthly Net** | **€2,291.73** | |

> *Note: The €20k–€40k additional deduction is tested against total modeled employment income (RAL). At RAL €40,000, the deduction is exactly €0.00.*

---

## RAL €50,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €50,000.00 | User input |
| Employee INPS Contributions | −€4,595.00 | 9.19% × €50,000 |
| Taxable Income | €45,405.00 | €50,000 − €4,595 |
| Gross IRPEF | −€12,183.65 | 23% × €28,000 + 33% × (€45,405 − €28,000) |
| Art. 13 Employment Tax Credit | +€398.93 | €1,910 × [(50k−45,405)/22k] |
| Cuneo Fiscale — Additional Deduction | +€0.00 | RAL €50,000 > €40,000 — not applicable |
| Net IRPEF | −€11,784.72 | max(0, 12,183.65 − 398.93) |
| Lombardy Regional Surcharge | −€689.27 | Progressive on €45,405 |
| Milan Municipal Surcharge | −€363.24 | 0.80% × €45,405 |
| **Total Deductions** | **−€17,432.23** | |
| **Estimated Annual Net** | **€32,567.77** | |
| **Estimated Monthly Net** | **€2,713.98** | |

---

## RAL €75,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €75,000.00 | User input |
| Employee INPS Contributions | −€7,080.26 | 9.19% × €56,224 + (9.19%+1%) × (€75,000−€56,224) |
| Taxable Income | €67,919.74 | €75,000 − €7,080.26 |
| Gross IRPEF | −€21,405.49 | 23%×€28k + 33%×€22k + 43%×(€67,919.74−€50k) |
| Art. 13 Employment Tax Credit | +€0.00 | Taxable income > €50,000 — no credit |
| Cuneo Fiscale benefits | +€0.00 | Income > €40,000 — not applicable |
| Net IRPEF | −€21,405.49 | |
| Lombardy Regional Surcharge | −€1,078.31 | Progressive on €67,919.74 (top bracket > €50,000 at 1.73%) |
| Milan Municipal Surcharge | −€543.36 | 0.80% × €67,919.74 |
| **Total Deductions** | **−€30,107.42** | |
| **Estimated Annual Net** | **€44,892.58** | |
| **Estimated Monthly Net** | **€3,741.05** | |

> *INPS: 9.19% on first €56,224 = €5,168.99; then (9.19%+1%) on €18,776 = €1,911.27; total = €7,080.26*

---

## RAL €120,000

| Item | Amount | Notes |
|---|---|---|
| Gross Annual Salary (RAL) | €120,000.00 | User input |
| Employee INPS Contributions | −€11,665.76 | Ceiling at €122,295 — base+supplement to ceiling |
| Taxable Income | €108,334.24 | €120,000 − €11,665.76 |
| Gross IRPEF | −€38,783.72 | 23%×€28k + 33%×€22k + 43%×(€108,334.24−€50k) |
| Art. 13 Employment Tax Credit | +€0.00 | Taxable income > €50,000 — no credit |
| Cuneo Fiscale benefits | +€0.00 | Income > €40,000 — not applicable |
| Net IRPEF | −€38,783.72 | |
| Lombardy Regional Surcharge | −€1,777.48 | Progressive on €108,334.24 (all 4 brackets, top > €50k) |
| Milan Municipal Surcharge | −€866.67 | 0.80% × €108,334.24 |
| **Total Deductions** | **−€53,093.64** | |
| **Estimated Annual Net** | **€66,906.36** | |
| **Estimated Monthly Net** | **€5,575.53** | |

> *INPS: ceiling is €122,295. Income €120,000 < ceiling, so full income used:*
> *9.19% × €56,224 = €5,168.99; (9.19%+1%) × (€120,000−€56,224) = €6,496.77; total = €11,665.76*

---

## Summary Table (Estimated Values — 2026)

| RAL | INPS | Taxable Income | Net IRPEF | Regional | Municipal | Annual Net | Monthly Net | Eff. Rate |
|---|---|---|---|---|---|---|---|---|
| €20,000 | −€1,838.00 | €18,162.00 | −€406.70 | −€234.46 | €0.00 | **€17,520.84** | **€1,460.07** | 12.40% |
| €28,000 | −€2,573.20 | €25,426.80 | −€2,702.62 | −€349.24 | −€203.41 | **€22,171.52** | **€1,847.63** | 20.82% |
| €30,000 | −€2,757.00 | €27,243.00 | −€3,286.60 | −€377.94 | −€217.94 | **€23,360.52** | **€1,946.71** | 22.13% |
| €40,000 | −€3,676.00 | €36,324.00 | −€7,999.59 | −€533.07 | −€290.59 | **€27,500.74** | **€2,291.73** | 31.25% |
| €50,000 | −€4,595.00 | €45,405.00 | −€11,784.72 | −€689.27 | −€363.24 | **€32,567.77** | **€2,713.98** | 34.86% |
| €75,000 | −€7,080.26 | €67,919.74 | −€21,405.49 | −€1,078.31 | −€543.36 | **€44,892.58** | **€3,741.05** | 40.14% |
| €120,000 | −€11,665.76 | €108,334.24 | −€38,783.72 | −€1,777.48 | −€866.67 | **€66,906.36** | **€5,575.53** | 44.24% |

*Effective rate = (RAL − Annual Net) / RAL*

---

## Notes on Simplifications

- **Monthly net** = Annual net ÷ 12. Does not account for 13th/14th month payment structures.
- **Cuneo fiscale (≤€20k)**: The low-income benefit interacts with the trattamento integrativo in practice. This prototype includes the benefit as a credit against IRPEF but excludes the trattamento integrativo. Results for incomes below €15,000 should be treated as directional estimates only.
- **Cuneo fiscale (€20k–€40k)**: Tested against total modeled gross employment income / RAL (reddito complessivo).
- **Trattamento integrativo** (ex Bonus Renzi — up to €1,200 for incomes ≤€28,000): **Excluded**. Accurate calculation requires multi-pass computation with all personal deductions, which is beyond the scope of this simplified prototype.
- **INPS 9.19%**: Applies to standard FPLD employees. Special fund or sector-specific rates not modelled.
- **Lombard regional rates**: Official 2026 brackets (≤€15k: 1.23%, €15k–€28k: 1.58%, €28k–€50k: 1.72%, >€50k: 1.73%).
- **Milan municipal exemption**: Applied as a soglia (threshold), not a franchigia. Above €23,000 → 0.80% on entire taxable income.
