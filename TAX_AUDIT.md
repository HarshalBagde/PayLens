# TAX_AUDIT.md — PayLens
## Audit Date: 2026-08-28

This document records the findings of a systematic audit of every tax rule
implemented in `src/config/taxRules.ts` and `src/lib/salaryCalculator.ts`.

Each rule is assessed independently against official Italian sources.
No rate or threshold is assumed correct without verification.

---

## AUDIT 1 — National IRPEF Brackets

### Rule: IRPEF — First Bracket

```
Rule Name:          National IRPEF — First Bracket
Current Implementation: 23% on income up to €28,000
Official Source:    Law No. 199 of 30 December 2025 (Legge di Bilancio 2026),
                    Art. 1, comma 3; Agenzia delle Entrate
Tax Year:           2026
Verified Value:     23% on taxable income from €0 to €28,000
Verification Status: VERIFIED
Action Required:    None
```

### Rule: IRPEF — Second Bracket

```
Rule Name:          National IRPEF — Second Bracket
Current Implementation: 33% on income from €28,001 to €50,000
Official Source:    Law No. 199 of 30 December 2025 (Legge di Bilancio 2026),
                    Art. 1, comma 3. Rate reduced from 35% to 33%.
                    Confirmed by Agenzia delle Entrate guidance.
Tax Year:           2026
Verified Value:     33% on taxable income from €28,001 to €50,000
Verification Status: VERIFIED
Action Required:    None
```

### Rule: IRPEF — Third Bracket

```
Rule Name:          National IRPEF — Third Bracket
Current Implementation: 43% on income above €50,000
Official Source:    Law No. 199 of 30 December 2025 (Legge di Bilancio 2026),
                    Art. 1, comma 3.
Tax Year:           2026
Verified Value:     43% on taxable income above €50,000
Verification Status: VERIFIED
Action Required:    None
```

### Rule: IRPEF — Progressive Calculation Logic

```
Rule Name:          Progressive marginal-rate calculation
Current Implementation: applyProgressiveBrackets() — each rate applies only
                    to the income slice within the bracket
Verification Status: VERIFIED
Action Required:    None. Marginal (progressive) calculation is correct.
```

---

## AUDIT 2 — Employee Social Security Contributions (INPS)

### Rule: Base IVS Contribution Rate

```
Rule Name:          Employee INPS IVS base rate — FPLD (Fondo Pensioni
                    Lavoratori Dipendenti)
Current Implementation: 9.19%
Official Source:    INPS Circolare n. 6 del 30 gennaio 2026.
                    Standard FPLD allocation: 33% total, of which 23.81%
                    employer and 9.19% employee.
Tax Year:           2026
Verified Value:     9.19% for standard private-sector employees enrolled
                    in FPLD
Verification Status: VERIFIED WITH SIMPLIFICATION
Notes:              9.19% is the standard IVS rate for the general private
                    sector (AGO/FPLD). It does NOT apply universally:
                    - Special funds (Fondo Volo, ENPALS, etc.) have different rates.
                    - Some sectors or company types carry additional contributions
                      (e.g. CIGS, sickness fund top-ups).
                    - The prototype profile (standard permanent private-sector
                      employee, no special fund) makes 9.19% a defensible
                      simplification, but this must be explicitly stated.
Action Required:    Update source comment in taxRules.ts to cite INPS
                    Circolare n. 6/2026 and add explicit note about
                    FPLD-applicability limitation.
```

### Rule: INPS Supplementary 1% Threshold

```
Rule Name:          INPS supplementary 1% contribution threshold
Current Implementation: €56,224 annual
Official Source:    INPS Circolare n. 6 del 30 gennaio 2026
Tax Year:           2026
Verified Value:     €56,224
Verification Status: VERIFIED
Action Required:    Update source comment to cite INPS Circolare n. 6/2026.
```

### Rule: INPS Contribution Ceiling

```
Rule Name:          INPS annual contribution ceiling (massimale contributivo)
Current Implementation: €122,295
Official Source:    INPS Circolare n. 6 del 30 gennaio 2026
Tax Year:           2026
Verified Value:     €122,295
Verification Status: VERIFIED
Action Required:    Update source comment to cite INPS Circolare n. 6/2026.
```

---

## AUDIT 3 — Employment Tax Credit and Additional Tax-Relief Measures

### Rule: Employment Tax Credit — Base Detrazione (Art. 13, TUIR)

```
Rule Name:          Detrazione per lavoro dipendente — Art. 13, TUIR
Current Implementation:
    ≤ €15,000:           Fixed €1,955
    €15,001–€28,000:     €1,910 + €1,190 × [(28,000 − income) / 13,000]
    €28,001–€50,000:     €1,910 × [(50,000 − income) / 22,000]
    > €50,000:           €0
Official Source:    Art. 13, TUIR (D.P.R. 917/1986) as in force 2026,
                    confirmed by Agenzia delle Entrate guidance and
                    multiple tax practitioner sources.
Tax Year:           2026
Verified Value:     Formulas as currently implemented are correct for a
                    full-year standard employee.
Verification Status: VERIFIED
Notes:              The formula should technically be prorated by days worked
                    (giorni di lavoro / 365). For the simplified full-year
                    scenario this prototype models (no partial year), full-year
                    values are correct. This must be documented as a
                    simplification.
Action Required:    Document the full-year simplification in taxRules.ts.
                    No formula change required.
```

### Rule: Cuneo Fiscale — Additional Tax-Free Benefit for Income ≤ €20,000

```
Rule Name:          Cuneo fiscale — somma aggiuntiva esente (income ≤ €20,000)
Current Implementation: NOT IMPLEMENTED
Official Source:    Law No. 207 of 30 December 2024 (Legge di Bilancio 2025),
                    Art. 1, comma 4, confirmed as operative for 2026.
                    MEF guidance. Multiple secondary sources consistent.
Tax Year:           2026
Verified Value:
    ≤ €8,500:            7.1% × employment income (non-taxable addition)
    €8,501–€15,000:      5.3% × employment income (non-taxable addition)
    €15,001–€20,000:     4.8% × employment income (non-taxable addition)
    > €20,000:           Not applicable (separate deduction regime applies)
Verification Status: INCOMPLETE
Decision:           INCLUDED in the simplified model with documented
                    simplification.

                    Rationale for inclusion:
                    This is a structural, permanent cuneo fiscale measure that
                    applies automatically via payroll to all standard private-
                    sector employees within the income ranges. A standard
                    employee earning €20,000 receives this benefit in their
                    payslip as a matter of law. Excluding it would materially
                    underestimate net salary.

                    Simplifications applied:
                    1. The measure is calculated on "employment income"
                       (reddito da lavoro dipendente), which for this prototype
                       equals the RAL (no other income modelled).
                    2. The benefit reduces the employee's IRPEF liability as
                       a non-taxable addition to their compensation. In the
                       payroll calculation flow, it is modelled as a credit
                       against IRPEF (i.e., it reduces net IRPEF, capped at
                       zero). This is a simplification of the actual payroll
                       mechanism where it is paid separately.
                    3. At exactly €20,000, the benefit is zero (the 4.8% tier
                       applies to income from €15,001 to €20,000; above that
                       the €20k-€40k deduction regime applies).

Action Required:    Implement calculateLowIncomeBenefit() in salaryCalculator.ts.
                    Add constants to taxRules.ts.
                    Expose separately in SalaryCalculationResult.
                    Add to SalaryBreakdown UI.
```

### Rule: Cuneo Fiscale — Additional Deduction for Income €20,001–€40,000

```
Rule Name:          Cuneo fiscale — ulteriore detrazione (income €20,001–€40,000)
Current Implementation: calculateAdditionalEmploymentDeduction(grossAnnualSalary)
Official Source:    Law No. 207 of 30 December 2024 (Legge di Bilancio 2025),
                    Art. 1, comma 7, confirmed as operative for 2026.
                    Agenzia delle Entrate circulars / MEF official explainer.
Tax Year:           2026
Verified Value:
    €20,001–€32,000:     Fixed deduction of €1,000
    €32,001–€40,000:     €1,000 × [(40,000 − income) / 8,000]
    > €40,000:           €0
Income Basis:       "Reddito complessivo" (modeled as gross annual salary / RAL
                    in this single-income full-year employee prototype).
Verification Status: VERIFIED
Decision:           INCLUDED in the simplified model.

                    Rationale for inclusion:
                    This is a structural measure applied automatically by
                    payroll for all standard private-sector employees in the
                    range.

                    Simplifications applied:
                    1. Modelled as a credit against IRPEF (cannot make
                       net IRPEF negative), consistent with its fiscal nature
                       as a "detrazione".
                    2. Evaluated on grossAnnualSalary (RAL) representing
                       the employee's modeled reddito complessivo.
                    3. The lowIncomeBenefit (≤€20,000) and additionalDeduction
                       (€20,001–€40,000) are mutually exclusive.

Action Required:    None (corrected to use grossAnnualSalary).
```

### Rule: Trattamento Integrativo (ex Bonus Renzi — €1,200 max)

```
Rule Name:          Trattamento integrativo (D.L. 3/2020, Art. 1)
Current Implementation: NOT IMPLEMENTED
Official Source:    D.L. 5 February 2020, n. 3 (Art. 1), as amended.
                    Confirmed operative for 2026.
Tax Year:           2026
Verified Value:
    ≤ €15,000 (condition: IRPEF lorda > detrazione lavoro dipendente − €75):
                    Fixed €1,200
    €15,001–€28,000 (condition: sum of detrazioni > IRPEF lorda):
                    min(1,200, sum_of_detrazioni − IRPEF_lorda)
    > €28,000:      €0
Verification Status: REQUIRES HUMAN DECISION
Decision:           EXCLUDED from the simplified model.

                    Rationale for exclusion:
                    The trattamento integrativo is conditioned on the
                    relationship between IRPEF lorda and the sum of all
                    applicable detrazioni. In the full model, this includes
                    detrazioni for dependants, medical expenses, mortgage
                    interest, etc. The prototype explicitly excludes all
                    these items.

Action Required:    Document exclusion in all relevant files.
                    No implementation change required.
```

---

## AUDIT 4 — Lombardy Regional IRPEF

### Rule: Lombardy Regional IRPEF Brackets and Rates

```
Rule Name:          Lombardy addizionale regionale IRPEF
Current Implementation:
    ≤ €15,000:           1.23%
    €15,001–€28,000:     1.58%
    €28,001–€50,000:     1.72%
    > €50,000:           1.73%
Official Source:    Regione Lombardia / Dipartimento delle Finanze database
                    (finanze.gov.it) official 2026 rates.
Tax Year:           2026
Verified Value:     4-bracket progressive structure:
                    - Up to €15,000:                       1.23%
                    - Over €15,000 and up to €28,000:      1.58%
                    - Over €28,000 and up to €50,000:      1.72%
                    - Over €50,000:                        1.73%
Verification Status: VERIFIED
Action Required:    None (corrected to use €50,000 threshold).
```

### Rule: Lombardy Regional Tax Base

```
Rule Name:          Lombardy regional surcharge — taxable base
Current Implementation: Applied on taxableIncome (= gross − INPS contributions)
Verified Value:     The addizionale regionale is calculated on reddito
                    complessivo ai fini IRPEF, which for the simplified
                    single-income employee profile equals taxable income
                    as implemented.
Verification Status: VERIFIED WITH SIMPLIFICATION
Action Required:    None (simplification already consistent with profile).
```

---

## AUDIT 5 — Milan Municipal IRPEF

### Rule: Milan Municipal Surcharge Rate

```
Rule Name:          Milan addizionale comunale IRPEF — rate
Current Implementation: 0.80%
Official Source:    Comune di Milano — delibera del Consiglio Comunale
                    n. 46 del 28 settembre 2020 (confirmed unchanged for 2026
                    by comune.milano.it and finanze.gov.it registry).
Tax Year:           2026
Verified Value:     0.80%
Verification Status: VERIFIED
Action Required:    Update source comment to cite delibera n. 46/2020.
```

### Rule: Milan Municipal Exemption Threshold — Mechanism

```
Rule Name:          Milan addizionale comunale IRPEF — exemption at €23,000
Current Implementation:
    ≤ €23,000: tax = 0
    > €23,000: tax = taxableIncome × 0.80%  (applied to FULL income, not excess)
Official Source:    comune.milano.it explicitly states: "nel caso in cui il
                    reddito imponibile superi la soglia di 23.000,00 euro,
                    l'addizionale è dovuta sull'intero importo del reddito
                    imponibile (e non solo sulla parte eccedente)."
Tax Year:           2026
Verified Value:     Exemption is a threshold (soglia), NOT a franchigia.
                    Once income exceeds €23,000, the 0.80% applies to the
                    ENTIRE taxable income.
Verification Status: VERIFIED
Action Required:    Update source comment to explicitly note that the threshold
                    is NOT a franchigia (not a deductible floor). Current
                    implementation is CORRECT.
```

---

## SUMMARY TABLE

| Rule | Status | Action |
|---|---|---|
| IRPEF Bracket 1 (23%, ≤€28k) | VERIFIED | None |
| IRPEF Bracket 2 (33%, €28k–€50k) | VERIFIED | None |
| IRPEF Bracket 3 (43%, >€50k) | VERIFIED | None |
| IRPEF progressive calculation | VERIFIED | None |
| INPS base rate 9.19% (FPLD) | VERIFIED WITH SIMPLIFICATION | Update comments |
| INPS supplementary threshold €56,224 | VERIFIED | Update source |
| INPS ceiling €122,295 | VERIFIED | Update source |
| Art. 13 employment deduction formula | VERIFIED | Document full-year simplification |
| Cuneo fiscale — low income (≤€20k) | INCOMPLETE → INCLUDED | Implement |
| Cuneo fiscale — additional deduction (€20k–€40k) | INCOMPLETE → INCLUDED | Implement |
| Trattamento integrativo (ex Bonus Renzi) | REQUIRES HUMAN DECISION → EXCLUDED | Document |
| Lombardy regional brackets/rates | VERIFIED WITH SIMPLIFICATION | Update comments |
| Milan municipal rate 0.80% | VERIFIED | Update source |
| Milan municipal exemption (not franchigia) | VERIFIED — correctly implemented | Update comments |

---

## CORRECTIONS TO MAKE

1. **Add**: `calculateLowIncomeBenefit()` — cuneo fiscale somma aggiuntiva esente (≤€20,000)
2. **Add**: `calculateAdditionalEmploymentDeduction()` — cuneo fiscale detrazione (€20,001–€40,000)
3. **Add**: Constants for both measures to `taxRules.ts`
4. **Add**: Both as separate line items in `SalaryCalculationResult`
5. **Update**: All source comments in `taxRules.ts`
6. **Update**: `ASSUMPTIONS.md` to document exclusions
7. **Update**: `README.md` tax rules table

## RULES NOT CHANGED

- All IRPEF brackets: VERIFIED, no change
- Art. 13 formulas: VERIFIED, no change
- INPS rates/thresholds: VERIFIED, comment update only
- Lombardy brackets: VERIFIED WITH SIMPLIFICATION, comment update only
- Milan rate and mechanism: VERIFIED, comment update only

## EXCLUDED MEASURES (DOCUMENTED)

- **Trattamento integrativo** (ex Bonus Renzi): Excluded. Accurate calculation requires
  knowing all detrazioni and running a multi-pass computation beyond the scope of a
  simplified prototype. Affects primarily incomes below €15,000.
- **Cuneo fiscale — somma aggiuntiva below €20k (for the ≤€8,500 sub-band)**:
  In practice the 7.1% benefit below €8,500 intersects with the no-tax area in a
  complex way. The prototype will include it as a credit against IRPEF, clearly
  labelled as an approximation.
