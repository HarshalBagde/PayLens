/**
 * Salary type definitions.
 *
 * Separating types from business logic keeps both concerns clean and makes the
 * calculation result easy to pass between components without importing any
 * calculation functions.
 *
 * AUDIT DATE: 2026-08-28 — SalaryCalculationResult updated to include
 * cuneo fiscale benefit fields added after the tax calculation audit.
 */

// ---------------------------------------------------------------------------
// Core Calculation Result
// ---------------------------------------------------------------------------

/**
 * The complete output of a single salary calculation run.
 *
 * All monetary values are in EUR and expressed as positive numbers.
 * Deductions are subtracted from gross salary in the calculation engine;
 * the consumer is responsible for rendering them with minus signs where
 * appropriate.
 */
export interface SalaryCalculationResult {
  /** Gross annual salary as entered by the user (RAL). */
  grossAnnualSalary: number;

  /** Employee INPS social-security contributions (deducted from gross). */
  employeeContributions: number;

  /**
   * Taxable income = grossAnnualSalary − employeeContributions.
   * This is the base on which IRPEF and local surcharges are calculated.
   */
  taxableIncome: number;

  /** Gross IRPEF computed via progressive national brackets. */
  grossIrpef: number;

  /**
   * Standard employment tax credit — detrazione per lavoro dipendente
   * (Art. 13, TUIR). Applied against grossIrpef; cannot make net IRPEF
   * negative.
   */
  employmentTaxCredit: number;

  /**
   * Cuneo fiscale benefit — somma aggiuntiva esente for income ≤ €20,000.
   * (Law No. 207/2024, Art. 1, c.4, operative for 2026)
   * Zero for incomes above €20,000.
   * Modelled as a credit against IRPEF in this prototype.
   */
  lowIncomeBenefit: number;

  /**
   * Cuneo fiscale — additional employment deduction for income €20,001–€40,000.
   * (Law No. 207/2024, Art. 1, c.7, operative for 2026)
   * Zero outside this income range.
   * Modelled as a credit against IRPEF in this prototype.
   */
  additionalEmploymentDeduction: number;

  /**
   * Net IRPEF = max(0, grossIrpef − employmentTaxCredit − lowIncomeBenefit
   *                              − additionalEmploymentDeduction).
   */
  netIrpef: number;

  /** Lombardy regional IRPEF surcharge (addizionale regionale). */
  regionalTax: number;

  /** Milan municipal IRPEF surcharge (addizionale comunale). */
  municipalTax: number;

  /**
   * Total amount deducted from gross salary:
   *   employeeContributions + netIrpef + regionalTax + municipalTax
   */
  totalDeductions: number;

  /** Estimated annual net salary = grossAnnualSalary − totalDeductions. */
  annualNetSalary: number;

  /**
   * Estimated monthly net salary = annualNetSalary / 12.
   * This prototype divides by 12 regardless of whether the employment
   * contract specifies 13 or 14 monthly payments.
   */
  monthlyNetSalary: number;
}

// ---------------------------------------------------------------------------
// Input Validation
// ---------------------------------------------------------------------------

/** Result returned by the salary input validation function. */
export type ValidationResult =
  | { valid: true }
  | { valid: false; message: string };
