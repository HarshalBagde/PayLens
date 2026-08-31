/**
 * Italian Tax Rules Configuration — 2026
 *
 * This file centralises every tax rate, threshold and formula used by the
 * salary calculator.  No rate or threshold should appear anywhere else in
 * the codebase.
 *
 * Every rule is annotated with:
 *   - Rule name
 *   - Tax year
 *   - Value / formula
 *   - Thresholds
 *   - Source (official where available)
 *   - Date verified
 *
 * Updating tax rules for a new year only requires editing this file.
 *
 * AUDIT DATE: 2026-08-28
 * See TAX_AUDIT.md for the full audit findings.
 */

// ---------------------------------------------------------------------------
// Tax Year
// ---------------------------------------------------------------------------

/**
 * The tax year this configuration applies to.
 * Change this when updating to a new set of verified rules.
 */
export const TAX_YEAR = 2026;

// ---------------------------------------------------------------------------
// National IRPEF — Progressive Brackets
//
// Rule:       National IRPEF (Imposta sul Reddito delle Persone Fisiche)
// Tax Year:   2026
// Authority:  Law No. 199 of 30 December 2025 (Legge di Bilancio 2026),
//             Art. 1, comma 3.
// Source:     Agenzia delle Entrate; Ministry of Economy and Finance (MEF)
// Date Verified: 2026-08-28
//
// The second bracket was reduced from 35% to 33% effective 1 January 2026.
//
// Audit Status: VERIFIED
// ---------------------------------------------------------------------------

export interface IrpefBracket {
  /** Lower bound of the bracket (inclusive, EUR) */
  lowerBound: number;
  /** Upper bound of the bracket (inclusive, EUR; use Infinity for the top bracket) */
  upperBound: number;
  /** Marginal rate as a decimal (e.g. 0.23 = 23%) */
  rate: number;
}

export const IRPEF_BRACKETS: IrpefBracket[] = [
  {
    lowerBound: 0,
    upperBound: 28_000,
    rate: 0.23, // 23% — first bracket
  },
  {
    lowerBound: 28_000,
    upperBound: 50_000,
    rate: 0.33, // 33% — second bracket (reduced from 35% by Budget Law 2026, Art. 1 c.3)
  },
  {
    lowerBound: 50_000,
    upperBound: Infinity,
    rate: 0.43, // 43% — third bracket (top rate)
  },
];

// ---------------------------------------------------------------------------
// Employee Social Security Contributions (INPS — IVS / FPLD)
//
// Rule:       Employee IVS (Invalidità, Vecchiaia e Superstiti) contribution
//             for standard private-sector employees enrolled in FPLD
//             (Fondo Pensioni Lavoratori Dipendenti).
// Tax Year:   2026
// Authority:  INPS Circolare n. 6 del 30 gennaio 2026
// Source:     inps.it (Circolare n. 6/2026)
// Date Verified: 2026-08-28
//
// SIMPLIFICATION NOTE:
//   The 9.19% base rate is the standard employee IVS share for the general
//   private sector (AGO/FPLD). It applies to the employee profile modelled
//   by this prototype: permanent private-sector employee, standard contract,
//   enrolled in the general FPLD scheme.
//
//   This rate does NOT apply to:
//   - Special pension funds (Fondo Volo, ENPALS/ex-ENPALS for entertainment
//     workers, ex-IPOST, etc.)
//   - Public sector employees (different INPDAP/gestione separata rules)
//   - Workers enrolled in sector-specific schemes
//   - Gestione Separata (freelancers/collaborators)
//   Additional sector-specific contributions (e.g. CIGS, sickness fund
//   top-ups) are also excluded from this simplified model.
//
// Audit Status: VERIFIED WITH SIMPLIFICATION — profile: standard FPLD employee
// ---------------------------------------------------------------------------

/** Standard employee IVS base rate (FPLD — Fondo Pensioni Lavoratori Dipendenti) */
export const INPS_BASE_RATE = 0.0919; // 9.19% — INPS Circ. n. 6/2026

/**
 * Annual threshold above which the supplementary 1% contribution applies.
 *
 * Rule:       INPS supplementary contribution threshold
 * Tax Year:   2026
 * Value:      €56,224
 * Source:     INPS Circolare n. 6 del 30 gennaio 2026 (inps.it)
 * Date Verified: 2026-08-28
 * Audit Status: VERIFIED
 */
export const INPS_SUPPLEMENTARY_THRESHOLD = 56_224;

/**
 * Additional 1% contribution rate on income above INPS_SUPPLEMENTARY_THRESHOLD
 * and up to INPS_CEILING.
 *
 * Source: INPS Circolare n. 6/2026
 * Audit Status: VERIFIED
 */
export const INPS_SUPPLEMENTARY_RATE = 0.01; // 1%

/**
 * Annual earnings ceiling above which no INPS contributions are due.
 *
 * Rule:       INPS contribution ceiling (massimale contributivo)
 * Tax Year:   2026
 * Value:      €122,295
 * Source:     INPS Circolare n. 6 del 30 gennaio 2026 (inps.it)
 * Date Verified: 2026-08-28
 * Audit Status: VERIFIED
 */
export const INPS_CEILING = 122_295;

// ---------------------------------------------------------------------------
// Employment Tax Credit — Detrazione per Lavoro Dipendente
//
// Rule:       Detrazione per lavoro dipendente
// Tax Year:   2026
// Authority:  Art. 13, comma 1, TUIR (D.P.R. 22 dicembre 1986, n. 917),
//             as in force for tax year 2026.
// Source:     Agenzia delle Entrate; Art. 13 TUIR text
// Date Verified: 2026-08-28
//
// SIMPLIFICATION NOTE:
//   In the full Italian payroll calculation, the detrazione is prorated by
//   the number of days worked in the year (giorni / 365). This prototype
//   assumes a full year of employment (365 days). The full-year amounts
//   are therefore used without proration.
//
//   The credit is applied against gross IRPEF; it cannot produce a negative
//   net IRPEF (non-refundable).
//
// Audit Status: VERIFIED (formulas correct; full-year simplification documented)
// ---------------------------------------------------------------------------

/**
 * Income threshold below which the fixed Art. 13 employment credit applies.
 *   Income ≤ €15,000 → credit = €1,955 (fixed)
 */
export const EMPLOYMENT_CREDIT_FIXED_THRESHOLD = 15_000;
export const EMPLOYMENT_CREDIT_FIXED_AMOUNT = 1_955; // EUR — Art. 13 c.1 lit. a)

/**
 * Base credit amount used in both phase-out formulas (bands 2 and 3).
 * Equals the credit at the transition point €28,000.
 */
export const EMPLOYMENT_CREDIT_BASE = 1_910; // EUR

/**
 * Additional credit component for the €15,001–€28,000 band.
 *
 *   Income €15,001–€28,000:
 *     credit = €1,910 + €1,190 × [(28,000 − income) / 13,000]
 *
 * At €15,000 this evaluates to €1,910 + €1,190 = €3,100.
 * At €28,000 this evaluates to €1,910 + 0 = €1,910.
 */
export const EMPLOYMENT_CREDIT_MID_ADDITIONAL = 1_190; // EUR — Art. 13 c.1 lit. b)
export const EMPLOYMENT_CREDIT_MID_UPPER = 28_000; // EUR
export const EMPLOYMENT_CREDIT_MID_RANGE = 13_000; // EUR (28,000 − 15,000)

/**
 * Upper income limit for the third Art. 13 band.
 *
 *   Income €28,001–€50,000:
 *     credit = €1,910 × [(50,000 − income) / 22,000]
 *   Income > €50,000: credit = 0
 */
export const EMPLOYMENT_CREDIT_UPPER_INCOME = 50_000; // EUR — Art. 13 c.1 lit. c)
export const EMPLOYMENT_CREDIT_UPPER_RANGE = 22_000; // EUR (50,000 − 28,000)

// ---------------------------------------------------------------------------
// Cuneo Fiscale — Low-Income Tax-Free Benefit (≤ €20,000)
//
// Rule:       Cuneo fiscale — somma aggiuntiva esente da tassazione
//             for employees with income ≤ €20,000
// Tax Year:   2026
// Authority:  Law No. 207 of 30 December 2024 (Legge di Bilancio 2025),
//             Art. 1, comma 4, confirmed as operative for 2026.
// Source:     MEF official guidance; multiple practitioner sources consistent.
// Date Verified: 2026-08-28
//
// This benefit is a non-taxable addition paid by the employer (sostituto
// d'imposta) in the payslip. It is calculated as a percentage of employment
// income (reddito da lavoro dipendente).
//
// SIMPLIFICATION NOTE:
//   In actual payroll, this amount is paid as a separate non-taxable
//   component. In this prototype it is modelled as a credit against IRPEF
//   (reducing net IRPEF, capped at zero), which approximates the net effect
//   on take-home pay. The prototype uses the RAL as the employment income
//   base (no other income sources are modelled).
//
// Audit Status: INCOMPLETE → INCLUDED (see TAX_AUDIT.md, Audit 3)
// ---------------------------------------------------------------------------

export interface LowIncomeBenefitTier {
  lowerBound: number;
  upperBound: number;
  rate: number;
}

/**
 * Three-tier rate structure for the cuneo fiscale low-income benefit.
 * Applied to employment income (this prototype uses RAL as the base).
 */
export const LOW_INCOME_BENEFIT_TIERS: LowIncomeBenefitTier[] = [
  { lowerBound: 0,      upperBound: 8_500,  rate: 0.071 }, // 7.1%
  { lowerBound: 8_500,  upperBound: 15_000, rate: 0.053 }, // 5.3%
  { lowerBound: 15_000, upperBound: 20_000, rate: 0.048 }, // 4.8%
];

/**
 * Income ceiling above which the low-income benefit is zero.
 * Above this, the additional employment deduction (€20k–€40k) may apply.
 */
export const LOW_INCOME_BENEFIT_CEILING = 20_000;

// ---------------------------------------------------------------------------
// Cuneo Fiscale — Additional Employment Deduction (€20,001–€40,000)
//
// Rule:       Cuneo fiscale — ulteriore detrazione fiscale
//             for employees with income €20,001–€40,000
// Tax Year:   2026
// Authority:  Law No. 207 of 30 December 2024 (Legge di Bilancio 2025),
//             Art. 1, comma 7, confirmed as operative for 2026.
// Source:     MEF official guidance; formula confirmed by multiple sources.
// Date Verified: 2026-08-28
//
// This is an additional tax deduction applied automatically by the employer.
// Based on "reddito complessivo" (modeled as RAL / gross annual salary in this prototype).
//   €20,001–€32,000: Fixed €1,000
//   €32,001–€40,000: €1,000 × [(40,000 − income) / 8,000]  (tapers to 0)
//   > €40,000:        €0
//
// This deduction is mutually exclusive with the low-income benefit (≤€20,000).
//
// Audit Status: INCOMPLETE → INCLUDED (see TAX_AUDIT.md, Audit 3)
// ---------------------------------------------------------------------------

/** Lower income bound where the additional employment deduction begins. */
export const ADDITIONAL_DEDUCTION_LOWER = 20_000; // EUR

/** Upper income bound where the fixed €1,000 deduction ends. */
export const ADDITIONAL_DEDUCTION_FIXED_UPPER = 32_000; // EUR

/** Fixed deduction amount for income €20,001–€32,000. */
export const ADDITIONAL_DEDUCTION_FIXED_AMOUNT = 1_000; // EUR

/** Upper income bound where the deduction phases out to zero. */
export const ADDITIONAL_DEDUCTION_PHASE_OUT_UPPER = 40_000; // EUR

/** Phase-out range: €40,000 − €32,000 */
export const ADDITIONAL_DEDUCTION_PHASE_OUT_RANGE = 8_000; // EUR

// ---------------------------------------------------------------------------
// Lombardy Regional IRPEF Surcharge (Addizionale Regionale)
//
// Rule:       Lombardy regional IRPEF surcharge (addizionale regionale IRPEF)
// Tax Year:   2026
// Authority:  Regione Lombardia — official 2026 structure confirmed by
//             Department of Finance database (finanze.gov.it).
// Source:     Dipartimento delle Finanze (finanze.gov.it) / Regione Lombardia
// Date Verified: 2026-08-28
//
// Official 2026 Structure:
//   - Up to €15,000:                       1.23%
//   - Over €15,000 and up to €28,000:      1.58%
//   - Over €28,000 and up to €50,000:      1.72%
//   - Over €50,000:                        1.73%
//
// Audit Status: VERIFIED (Official 2026 4-bracket structure)
// ---------------------------------------------------------------------------

export interface RegionalBracket {
  lowerBound: number;
  upperBound: number;
  rate: number;
}

export const LOMBARDY_REGIONAL_BRACKETS: RegionalBracket[] = [
  {
    lowerBound: 0,
    upperBound: 15_000,
    rate: 0.0123, // 1.23%
  },
  {
    lowerBound: 15_000,
    upperBound: 28_000,
    rate: 0.0158, // 1.58%
  },
  {
    lowerBound: 28_000,
    upperBound: 50_000,
    rate: 0.0172, // 1.72%
  },
  {
    lowerBound: 50_000,
    upperBound: Infinity,
    rate: 0.0173, // 1.73%
  },
];

// ---------------------------------------------------------------------------
// Milan Municipal IRPEF Surcharge (Addizionale Comunale)
//
// Rule:       Milan municipal IRPEF surcharge (addizionale comunale IRPEF)
// Tax Year:   2026
// Authority:  Comune di Milano — delibera del Consiglio Comunale
//             n. 46 del 28 settembre 2020 (confirmed unchanged for 2026)
// Source:     comune.milano.it; finanze.gov.it registry
// Date Verified: 2026-08-28
//
// IMPORTANT — EXEMPTION MECHANISM:
//   The €23,000 threshold is a SOGLIA (threshold), NOT a FRANCHIGIA (floor).
//   If taxable income exceeds €23,000, the 0.80% applies to the ENTIRE
//   taxable income — not only the amount above €23,000.
//   Source: comune.milano.it explicitly states:
//   "l'addizionale è dovuta sull'intero importo del reddito imponibile
//    (e non solo sulla parte eccedente)"
//
// Audit Status: VERIFIED. Current implementation is CORRECT.
// ---------------------------------------------------------------------------

/**
 * Flat municipal surcharge rate.
 * Applied to full taxable income when income exceeds the exemption threshold.
 */
export const MILAN_MUNICIPAL_RATE = 0.008; // 0.80% — delibera n. 46/2020

/**
 * Income exemption threshold.
 * Taxpayers with taxable income AT OR BELOW this amount pay no surcharge.
 * Above this threshold, 0.80% applies to the ENTIRE taxable income
 * (not only the excess — see note above).
 */
export const MILAN_MUNICIPAL_EXEMPTION_THRESHOLD = 23_000; // EUR
