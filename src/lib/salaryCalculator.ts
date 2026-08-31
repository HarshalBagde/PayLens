/**
 * Salary Calculation Engine
 *
 * Pure functions for computing Italian employee net salary from RAL (Reddito
 * Annuo Lordo — annual gross salary).
 *
 * Architecture principles:
 *  - Every function is pure: same inputs always produce the same output.
 *  - No React imports or side effects.
 *  - All tax rates and thresholds are imported from src/config/taxRules.ts.
 *  - No magic numbers inside this file.
 *  - Intermediate values are kept as precise floating-point numbers.
 *  - All monetary return values are precise; rounding to 2 dp is done once
 *    in calculateNetSalary() for display consistency.
 *
 * AUDIT DATE: 2026-08-28
 * Two additional cuneo fiscale functions added after tax calculation audit:
 *   - calculateLowIncomeBenefit()        (≤ €20,000 somma aggiuntiva)
 *   - calculateAdditionalEmploymentDeduction() (€20,001–€40,000 detrazione)
 * See TAX_AUDIT.md for full audit findings and decisions.
 *
 * Calculation order (TAX_RULES.md):
 *  1. Employee INPS contributions
 *  2. Taxable income = gross − contributions
 *  3. Gross IRPEF (progressive)
 *  4. Art. 13 employment tax credit (detrazione lavoro dipendente)
 *  5. Cuneo fiscale — low-income benefit (≤ €20,000)
 *  6. Cuneo fiscale — additional employment deduction (€20,001–€40,000)
 *  7. Net IRPEF = max(0, grossIrpef − credit − lowIncomeBenefit − addlDeduction)
 *  8. Lombardy regional surcharge
 *  9. Milan municipal surcharge
 * 10. Total deductions
 * 11. Annual net salary
 * 12. Monthly net salary (annual / 12)
 */

import {
  ADDITIONAL_DEDUCTION_FIXED_AMOUNT,
  ADDITIONAL_DEDUCTION_FIXED_UPPER,
  ADDITIONAL_DEDUCTION_LOWER,
  ADDITIONAL_DEDUCTION_PHASE_OUT_RANGE,
  ADDITIONAL_DEDUCTION_PHASE_OUT_UPPER,
  EMPLOYMENT_CREDIT_BASE,
  EMPLOYMENT_CREDIT_FIXED_AMOUNT,
  EMPLOYMENT_CREDIT_FIXED_THRESHOLD,
  EMPLOYMENT_CREDIT_MID_ADDITIONAL,
  EMPLOYMENT_CREDIT_MID_RANGE,
  EMPLOYMENT_CREDIT_MID_UPPER,
  EMPLOYMENT_CREDIT_UPPER_INCOME,
  EMPLOYMENT_CREDIT_UPPER_RANGE,
  INPS_BASE_RATE,
  INPS_CEILING,
  INPS_SUPPLEMENTARY_RATE,
  INPS_SUPPLEMENTARY_THRESHOLD,
  IRPEF_BRACKETS,
  LOMBARDY_REGIONAL_BRACKETS,
  LOW_INCOME_BENEFIT_CEILING,
  LOW_INCOME_BENEFIT_TIERS,
  MILAN_MUNICIPAL_EXEMPTION_THRESHOLD,
  MILAN_MUNICIPAL_RATE,
} from '../config/taxRules';
import type { SalaryCalculationResult, ValidationResult } from '../types/salary';

// ---------------------------------------------------------------------------
// Helper: apply progressive brackets
// ---------------------------------------------------------------------------

interface Bracket {
  lowerBound: number;
  upperBound: number;
  rate: number;
}

/**
 * Applies a set of progressive (marginal) tax brackets to a given income.
 *
 * Only the portion of income that falls within each bracket is taxed at that
 * bracket's rate.  The highest rate is NEVER applied to the entire income.
 *
 * @param income   Annual income to tax (EUR)
 * @param brackets Sorted array of tax brackets (lowerBound ascending)
 * @returns        Total tax computed across all brackets
 */
function applyProgressiveBrackets(income: number, brackets: Bracket[]): number {
  let tax = 0;

  for (const bracket of brackets) {
    if (income <= bracket.lowerBound) {
      // Income falls entirely below this bracket — nothing more to tax.
      break;
    }

    // The slice of income that falls within this bracket.
    const bracketIncome = Math.min(income, bracket.upperBound) - bracket.lowerBound;
    tax += bracketIncome * bracket.rate;
  }

  return tax;
}

// ---------------------------------------------------------------------------
// Step 1: Employee Social-Security Contributions (INPS)
// ---------------------------------------------------------------------------

/**
 * Calculates employee INPS IVS contributions for a given gross annual salary.
 *
 * Rules (2026 — INPS Circolare n. 6/2026):
 *  - 9.19% (FPLD base rate) on the full salary up to the ceiling €122,295.
 *  - Additional 1% on the portion of salary above €56,224, up to the ceiling.
 *  - No contributions on income above €122,295.
 *
 * SIMPLIFICATION: 9.19% is the standard FPLD rate for general private-sector
 * employees. Special funds and sector-specific contributions are excluded.
 * See taxRules.ts for the full applicability note.
 *
 * @param grossAnnualSalary  Annual gross salary in EUR (RAL)
 * @returns                  Total employee INPS contributions (EUR)
 */
export function calculateEmployeeContributions(grossAnnualSalary: number): number {
  // Apply the annual contribution ceiling.
  const contributionBase = Math.min(grossAnnualSalary, INPS_CEILING);

  // Base contribution: 9.19% on the full contribution base.
  const baseContribution = contributionBase * INPS_BASE_RATE;

  // Supplementary 1% on income above the supplementary threshold.
  const supplementaryBase = Math.max(
    0,
    Math.min(grossAnnualSalary, INPS_CEILING) - INPS_SUPPLEMENTARY_THRESHOLD
  );
  const supplementaryContribution = supplementaryBase * INPS_SUPPLEMENTARY_RATE;

  return baseContribution + supplementaryContribution;
}

// ---------------------------------------------------------------------------
// Step 2: Taxable Income
// ---------------------------------------------------------------------------

/**
 * Calculates taxable income (reddito imponibile IRPEF).
 *
 * Employee social-security contributions are fully deductible for IRPEF
 * purposes, reducing the tax base.
 *
 * @param grossAnnualSalary     Annual gross salary in EUR
 * @param employeeContributions Employee INPS contributions in EUR
 * @returns                     Taxable income (EUR)
 */
export function calculateTaxableIncome(
  grossAnnualSalary: number,
  employeeContributions: number
): number {
  return grossAnnualSalary - employeeContributions;
}

// ---------------------------------------------------------------------------
// Step 3: Gross National IRPEF
// ---------------------------------------------------------------------------

/**
 * Calculates gross national IRPEF using progressive tax brackets.
 *
 * 2026 brackets (Law No. 199/2025, Art. 1, c.3):
 *  - 23% on the first €28,000
 *  - 33% on €28,001–€50,000
 *  - 43% on income above €50,000
 *
 * @param taxableIncome  Annual taxable income (EUR)
 * @returns              Gross IRPEF before credits (EUR)
 */
export function calculateIrpef(taxableIncome: number): number {
  return applyProgressiveBrackets(taxableIncome, IRPEF_BRACKETS);
}

// ---------------------------------------------------------------------------
// Step 4: Standard Employment Tax Credit — Art. 13 TUIR
// ---------------------------------------------------------------------------

/**
 * Calculates the standard employment income tax credit (detrazione per lavoro
 * dipendente) under Art. 13, comma 1, TUIR.
 *
 * Formulas by income band:
 *  - ≤ €15,000:           Fixed €1,955
 *  - €15,001–€28,000:     €1,910 + €1,190 × [(28,000 − income) / 13,000]
 *  - €28,001–€50,000:     €1,910 × [(50,000 − income) / 22,000]
 *  - > €50,000:           €0
 *
 * SIMPLIFICATION: The formula is applied in full (no proration by days
 * worked). Assumes a full tax year of employment.
 *
 * The credit is non-refundable — it cannot make net IRPEF negative.
 *
 * @param taxableIncome  Annual taxable income (EUR)
 * @returns              Art. 13 employment tax credit (EUR, non-negative)
 */
export function calculateEmploymentTaxCredit(taxableIncome: number): number {
  if (taxableIncome <= EMPLOYMENT_CREDIT_FIXED_THRESHOLD) {
    // Band 1: fixed credit — Art. 13 c.1 lit. a)
    return EMPLOYMENT_CREDIT_FIXED_AMOUNT;
  }

  if (taxableIncome <= EMPLOYMENT_CREDIT_MID_UPPER) {
    // Band 2: linearly decreasing from ~€3,100 at €15,000 to €1,910 at €28,000
    const credit =
      EMPLOYMENT_CREDIT_BASE +
      EMPLOYMENT_CREDIT_MID_ADDITIONAL *
        ((EMPLOYMENT_CREDIT_MID_UPPER - taxableIncome) / EMPLOYMENT_CREDIT_MID_RANGE);
    return Math.max(0, credit);
  }

  if (taxableIncome <= EMPLOYMENT_CREDIT_UPPER_INCOME) {
    // Band 3: linearly decreasing from €1,910 at €28,000 to €0 at €50,000
    const credit =
      EMPLOYMENT_CREDIT_BASE *
      ((EMPLOYMENT_CREDIT_UPPER_INCOME - taxableIncome) / EMPLOYMENT_CREDIT_UPPER_RANGE);
    return Math.max(0, credit);
  }

  // Above €50,000: no credit.
  return 0;
}

// ---------------------------------------------------------------------------
// Step 5: Cuneo Fiscale — Low-Income Benefit (≤ €20,000)
// ---------------------------------------------------------------------------

/**
 * Calculates the cuneo fiscale somma aggiuntiva esente for employees with
 * income at or below €20,000.
 *
 * Law No. 207/2024 (Legge di Bilancio 2025), Art. 1, c.4, operative for 2026.
 *
 * Rates applied to gross annual salary (RAL):
 *  - ≤ €8,500:           7.1%
 *  - €8,501–€15,000:     5.3%
 *  - €15,001–€20,000:    4.8%
 *  - > €20,000:          €0 (separate measure applies)
 *
 * SIMPLIFICATION: In actual payroll, this is a non-taxable addition to the
 * payslip. In this prototype it is modelled as a credit that reduces net IRPEF
 * (capped at zero). This approximates the net cash effect on take-home pay.
 * The calculation uses the RAL as the employment income base.
 *
 * @param grossAnnualSalary  Annual gross salary in EUR (used as employment income base)
 * @returns                  Low-income cuneo fiscale benefit (EUR, non-negative)
 */
export function calculateLowIncomeBenefit(grossAnnualSalary: number): number {
  if (grossAnnualSalary > LOW_INCOME_BENEFIT_CEILING) {
    return 0;
  }

  // Each tier applies only to the income slice within its range.
  // Unlike IRPEF, this is NOT a progressive marginal tax — each tier applies
  // to the ENTIRE income in that range (it is not additive across tiers).
  // The benefit is determined by which tier the income falls into,
  // and the rate applies to the full income.
  let rate = 0;
  for (const tier of LOW_INCOME_BENEFIT_TIERS) {
    if (grossAnnualSalary > tier.lowerBound && grossAnnualSalary <= tier.upperBound) {
      rate = tier.rate;
      break;
    }
    if (grossAnnualSalary <= tier.lowerBound) {
      break;
    }
  }

  // Special case: income of exactly 0 — no benefit.
  if (grossAnnualSalary <= 0) return 0;

  return Math.max(0, grossAnnualSalary * rate);
}

// ---------------------------------------------------------------------------
// Step 6: Cuneo Fiscale — Additional Employment Deduction (€20,001–€40,000)
// ---------------------------------------------------------------------------

/**
 * Calculates the cuneo fiscale additional employment deduction for employees
 * with income between €20,001 and €40,000.
 *
 * Law No. 207/2024 (Legge di Bilancio 2025), Art. 1, c.7, operative for 2026.
 *
 * The statutory basis for this threshold test is "reddito complessivo".
 * In this simplified single-income full-year employee prototype, the gross
 * annual salary (RAL) is used as the modeled total employment income.
 *
 *  - Income ≤ €20,000:   €0
 *  - Income > €20,000 and ≤ €32,000: Fixed €1,000
 *  - Income > €32,000 and ≤ €40,000: €1,000 × [(40,000 − income) / 8,000]  (tapers to 0)
 *  - Income > €40,000:   €0
 *
 * SIMPLIFICATION: Modelled as a credit against IRPEF in this prototype,
 * consistent with its fiscal nature as a detrazione. Cannot make net IRPEF
 * negative (enforced by calculateNetIrpef).
 *
 * @param grossAnnualSalary  Annual gross salary / modeled total income in EUR (RAL)
 * @returns                  Additional cuneo fiscale deduction (EUR, non-negative)
 */
export function calculateAdditionalEmploymentDeduction(grossAnnualSalary: number): number {
  if (grossAnnualSalary <= ADDITIONAL_DEDUCTION_LOWER) {
    return 0;
  }

  if (grossAnnualSalary <= ADDITIONAL_DEDUCTION_FIXED_UPPER) {
    // Fixed €1,000 for income €20,001–€32,000
    return ADDITIONAL_DEDUCTION_FIXED_AMOUNT;
  }

  if (grossAnnualSalary <= ADDITIONAL_DEDUCTION_PHASE_OUT_UPPER) {
    // Linear taper from €1,000 at €32,000 down to €0 at €40,000
    const deduction =
      ADDITIONAL_DEDUCTION_FIXED_AMOUNT *
      ((ADDITIONAL_DEDUCTION_PHASE_OUT_UPPER - grossAnnualSalary) /
        ADDITIONAL_DEDUCTION_PHASE_OUT_RANGE);
    return Math.max(0, deduction);
  }

  // Above €40,000: no deduction.
  return 0;
}

// ---------------------------------------------------------------------------
// Step 7: Net IRPEF
// ---------------------------------------------------------------------------

/**
 * Calculates net IRPEF after applying all applicable credits and deductions.
 *
 * All three relief measures are non-refundable — net IRPEF cannot be negative.
 *
 * @param grossIrpef                    Gross IRPEF before credits (EUR)
 * @param employmentTaxCredit           Art. 13 detrazione (EUR)
 * @param lowIncomeBenefit              Cuneo fiscale ≤€20k benefit (EUR)
 * @param additionalEmploymentDeduction Cuneo fiscale €20k–€40k deduction (EUR)
 * @returns                             Net IRPEF (EUR, non-negative)
 */
export function calculateNetIrpef(
  grossIrpef: number,
  employmentTaxCredit: number,
  lowIncomeBenefit: number,
  additionalEmploymentDeduction: number
): number {
  return Math.max(0, grossIrpef - employmentTaxCredit - lowIncomeBenefit - additionalEmploymentDeduction);
}

// ---------------------------------------------------------------------------
// Step 8: Lombardy Regional IRPEF Surcharge
// ---------------------------------------------------------------------------

/**
 * Calculates the Lombardy regional IRPEF surcharge (addizionale regionale).
 *
 * Progressive brackets (2026 — Regione Lombardia):
 *  - 1.23% on first €15,000
 *  - 1.58% on €15,001–€28,000
 *  - 1.72% on €28,001–€55,000
 *  - 1.73% on income above €55,000
 *
 * @param taxableIncome  Annual taxable income (EUR)
 * @returns              Regional IRPEF surcharge (EUR)
 */
export function calculateRegionalTax(taxableIncome: number): number {
  return applyProgressiveBrackets(taxableIncome, LOMBARDY_REGIONAL_BRACKETS);
}

// ---------------------------------------------------------------------------
// Step 9: Milan Municipal IRPEF Surcharge
// ---------------------------------------------------------------------------

/**
 * Calculates the Milan municipal IRPEF surcharge (addizionale comunale).
 *
 * Rules (2026 — Comune di Milano, delibera n. 46/2020):
 *  - 0% if taxable income ≤ €23,000 (full exemption — SOGLIA, not franchigia)
 *  - 0.80% on the ENTIRE taxable income if above €23,000
 *
 * IMPORTANT: The €23,000 exemption is a threshold (soglia), NOT a deductible
 * floor (franchigia). If income exceeds €23,000, the 0.80% applies to the
 * full taxable income, not only the excess above €23,000.
 * Source: comune.milano.it.
 *
 * @param taxableIncome  Annual taxable income (EUR)
 * @returns              Municipal IRPEF surcharge (EUR)
 */
export function calculateMunicipalTax(taxableIncome: number): number {
  if (taxableIncome <= MILAN_MUNICIPAL_EXEMPTION_THRESHOLD) {
    return 0;
  }
  // Applied to ENTIRE taxable income (not only the excess over €23,000)
  return taxableIncome * MILAN_MUNICIPAL_RATE;
}

// ---------------------------------------------------------------------------
// Input Validation
// ---------------------------------------------------------------------------

/** Maximum RAL accepted by the calculator (reasonable upper limit). */
const MAX_SALARY = 10_000_000;

/**
 * Validates a raw salary string entered by the user.
 *
 * @param rawValue  Raw string from the input field
 * @returns         ValidationResult — either valid:true or valid:false with message
 */
export function validateSalaryInput(rawValue: string): ValidationResult {
  if (rawValue.trim() === '') {
    return { valid: false, message: 'Please enter an annual gross salary.' };
  }

  // Normalise: remove currency symbol, spaces, and thousands separators.
  const normalised = rawValue
    .replace(/[€\s]/g, '')
    .replace(/,(?=\d{3})/g, '')
    .replace(/\.(?=\d{3})/g, '');

  const value = parseFloat(normalised);

  if (isNaN(value)) {
    return { valid: false, message: 'Please enter a valid numeric salary.' };
  }

  if (value <= 0) {
    return { valid: false, message: 'Salary must be greater than zero.' };
  }

  if (value > MAX_SALARY) {
    return {
      valid: false,
      message: `Salary cannot exceed €${MAX_SALARY.toLocaleString('en-GB')}.`,
    };
  }

  return { valid: true };
}

/**
 * Parses a validated salary string into a number.
 *
 * @param rawValue  Raw string from the input field (assumed valid)
 * @returns         Numeric salary in EUR
 */
export function parseSalaryInput(rawValue: string): number {
  const normalised = rawValue
    .replace(/[€\s]/g, '')
    .replace(/,(?=\d{3})/g, '')
    .replace(/\.(?=\d{3})/g, '');
  return parseFloat(normalised);
}

// ---------------------------------------------------------------------------
// Main Entry Point: calculateNetSalary
// ---------------------------------------------------------------------------

/**
 * Calculates the full salary breakdown from gross annual salary (RAL).
 *
 * This is the single public entry point for the calculation engine.
 * All intermediate values are computed and returned so that the UI can
 * display a complete, transparent breakdown.
 *
 * All returned monetary values are rounded to 2 decimal places.
 *
 * @param grossAnnualSalary  Annual gross salary in EUR (must be > 0)
 * @returns                  Complete salary calculation result
 */
export function calculateNetSalary(grossAnnualSalary: number): SalaryCalculationResult {
  // Step 1: Employee INPS contributions (FPLD base rate + supplementary)
  const employeeContributions = calculateEmployeeContributions(grossAnnualSalary);

  // Step 2: Taxable income (gross − contributions)
  const taxableIncome = calculateTaxableIncome(grossAnnualSalary, employeeContributions);

  // Step 3: Gross national IRPEF (progressive brackets)
  const grossIrpef = calculateIrpef(taxableIncome);

  // Step 4: Standard employment tax credit (Art. 13, TUIR)
  const employmentTaxCredit = calculateEmploymentTaxCredit(taxableIncome);

  // Step 5: Cuneo fiscale — low-income benefit (≤ €20,000)
  // Uses gross salary as employment income base (no other income modelled).
  const lowIncomeBenefit = calculateLowIncomeBenefit(grossAnnualSalary);

  // Step 6: Cuneo fiscale — additional employment deduction (€20,001–€40,000)
  // Uses gross annual salary (RAL) as modeled "reddito complessivo" base.
  const additionalEmploymentDeduction = calculateAdditionalEmploymentDeduction(grossAnnualSalary);

  // Step 7: Net IRPEF (all credits applied; non-refundable — capped at 0)
  const netIrpef = calculateNetIrpef(
    grossIrpef,
    employmentTaxCredit,
    lowIncomeBenefit,
    additionalEmploymentDeduction
  );

  // Step 8: Lombardy regional surcharge (progressive)
  const regionalTax = calculateRegionalTax(taxableIncome);

  // Step 9: Milan municipal surcharge (flat, with threshold exemption)
  const municipalTax = calculateMunicipalTax(taxableIncome);

  // Step 10: Total deductions (contributions + taxes; cuneo fiscale offsets
  //          are captured in netIrpef, not added here separately)
  const totalDeductions = employeeContributions + netIrpef + regionalTax + municipalTax;

  // Step 11: Annual net salary
  const annualNetSalary = grossAnnualSalary - totalDeductions;

  // Step 12: Monthly net salary (simplified: annual / 12)
  const monthlyNetSalary = annualNetSalary / 12;

  // Round all values to 2 decimal places for display consistency.
  const round = (n: number) => Math.round(n * 100) / 100;

  return {
    grossAnnualSalary: round(grossAnnualSalary),
    employeeContributions: round(employeeContributions),
    taxableIncome: round(taxableIncome),
    grossIrpef: round(grossIrpef),
    employmentTaxCredit: round(employmentTaxCredit),
    lowIncomeBenefit: round(lowIncomeBenefit),
    additionalEmploymentDeduction: round(additionalEmploymentDeduction),
    netIrpef: round(netIrpef),
    regionalTax: round(regionalTax),
    municipalTax: round(municipalTax),
    totalDeductions: round(totalDeductions),
    annualNetSalary: round(annualNetSalary),
    monthlyNetSalary: round(monthlyNetSalary),
  };
}
