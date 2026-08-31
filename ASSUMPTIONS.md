# ASSUMPTIONS.md — PayLens (2026)

This document outlines the standard employee profile, modeling assumptions, intentional simplifications, and excluded measures in PayLens.

---

## 1. Standard Employee Profile

The calculator models a simplified benchmark scenario:
- **Contract Type:** Permanent full-time employee in the private sector (tempo indeterminato, CCNL terziario/commercio/industria).
- **Pension Scheme:** FPLD (Fondo Pensioni Lavoratori Dipendenti / AGO) managed by INPS.
- **Location of Residence / Work:** Milan (Comune di Milano), Lombardy (Regione Lombardia).
- **Work Period:** Full tax year (365 days).
- **Family Status:** Single employee without dependants (no spouse or children tax credits).
- **Other Income:** None (single income stream; RAL equals total employment income / reddito complessivo).
- **Tax Regimes:** Standard ordinary IRPEF regime (no special imposta sostitutiva or impatriati regime).

---

## 2. Implemented Measures & Assumptions

### 1. Employee INPS Social Security Contributions
- **Base Rate:** 9.19% on income up to the annual ceiling. (FPLD standard employee share).
- **Supplementary 1% Rate:** Applies to earnings exceeding €56,224 up to the ceiling (INPS Circolare n. 6/2026).
- **Ceiling (Massimale Contributivo):** €122,295 (INPS Circolare n. 6/2026). No employee contributions are levied on income above this cap.

### 2. Taxable Income (Reddito Imponibile)
- Calculated as: `Gross Annual Salary (RAL) − Employee INPS Contributions`.

### 3. National IRPEF (Budget Law 2026 — Law No. 199/2025)
- **First Bracket:** 23% on income up to €28,000.
- **Second Bracket:** 33% on income from €28,001 to €50,000 (reduced from 35%).
- **Third Bracket:** 43% on income above €50,000.
- Marginal tax rates apply strictly progressively to their respective income brackets.

### 4. Employment Tax Credit (Detrazione Lavoro Dipendente — Art. 13 TUIR)
- **Income ≤ €15,000:** Fixed €1,955.
- **Income €15,001–€28,000:** `€1,910 + €1,190 × [(28,000 − taxableIncome) / 13,000]`.
- **Income €28,001–€50,000:** `€1,910 × [(50,000 − taxableIncome) / 22,000]`.
- **Income > €50,000:** €0.
- *Simplification:* Assumes 365 days of employment (no day-count proration).

### 5. Cuneo Fiscale — Low-Income Tax-Free Benefit (Law 207/2024, Art. 1 c.4)
- **Income ≤ €8,500:** 7.1% of employment income.
- **Income €8,501–€15,000:** 5.3% of employment income.
- **Income €15,001–€20,000:** 4.8% of employment income.
- *Simplification:* In actual payroll, this is an exempt sum added to the payslip. In this prototype, it is modeled as an equivalent reduction in tax liability (credit against IRPEF, non-refundable).

### 6. Cuneo Fiscale — Additional Employment Deduction (Law 207/2024, Art. 1 c.7)
- **Income Basis:** "Reddito complessivo", modeled as the annual gross salary (RAL) since no other income is present.
- **Income ≤ €20,000:** €0.
- **Income €20,001–€32,000:** Fixed €1,000.
- **Income €32,001–€40,000:** `€1,000 × [(40,000 − RAL) / 8,000]` (linear taper to €0 at €40,000).
- **Income > €40,000:** €0.
- *Simplification:* Modeled as a non-refundable credit reducing net IRPEF.

### 7. Lombardy Regional IRPEF Surcharge (2026 Structure)
- Up to €15,000: 1.23%
- €15,001–€28,000: 1.58%
- €28,001–€50,000: 1.72%
- Above €50,000: 1.73%
- Applied progressively on taxable income.

### 8. Milan Municipal IRPEF Surcharge
- 0.80% flat rate.
- **Exemption Threshold:** €23,000 taxable income.
- *Crucial Rule:* The €23,000 threshold is a **soglia** (threshold), not a **franchigia** (deductible floor). Taxpayers earning > €23,000 pay 0.80% on their **entire** taxable income.

### 9. Monthly Salary Division
- Simplified as `Annual Net ÷ 12`. Does not model 13th/14th month disbursements (mensilità aggiuntive).

---

## 3. Explicitly Excluded Measures

1. **Trattamento Integrativo (ex Bonus Renzi, D.L. 3/2020 — max €1,200/year):**
   - Conditioned on the complex relationship between IRPEF lorda and the total sum of personal deductions (dependants, mortgage, medical).
   - In a simplified model without personal deductions, this creates circular dependencies and edge-case anomalies below €15,000. Excluded to keep the calculation deterministic and transparent.
2. **Severance Pay (TFR - Trattamento di Fine Rapporto):**
   - Accrues separately (approx. 6.91% of gross) and is paid upon termination; not part of regular monthly take-home pay.
3. **Employer Social Security Contributions:**
   - Excluded from the employee net take-home calculation.
4. **Variable Compensation / Premi di Risultato (1% tax) & Overtime Flat Tax (15%):**
   - Excluded from base RAL calculation.
