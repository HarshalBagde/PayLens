/**
 * Unit tests for the Italian salary calculation engine.
 *
 * Tests are fully independent of React — they only import pure functions
 * from src/lib/salaryCalculator.ts.
 *
 * AUDIT UPDATE (2026-08-28):
 * Added tests for two cuneo fiscale measures:
 *   - calculateLowIncomeBenefit()
 *   - calculateAdditionalEmploymentDeduction()
 * And updated calculateNetSalary invariants for new fields.
 *
 * Test coverage follows TEST_CASES.md:
 *  1.  Normal salary values (20k, 28k, 30k, 40k, 50k, 75k, 120k)
 *  2.  IRPEF bracket boundary tests
 *  3.  INPS threshold boundaries (56,224 / 122,295)
 *  4.  Art. 13 employment credit boundaries (15,000 / 28,000 / 50,000)
 *  5.  Cuneo fiscale — low-income benefit thresholds (8,500 / 15,000 / 20,000)
 *  6.  Cuneo fiscale — additional deduction thresholds (20,000 / 32,000 / 40,000)
 *  7.  Milan municipal exemption boundary (23,000)
 *  8.  Validation tests (empty, zero, negative, non-numeric, very large)
 *  9.  Mathematical invariants (for every valid input)
 * 10.  Regional tax sanity checks
 */

import { describe, expect, it } from 'vitest';
import {
  calculateAdditionalEmploymentDeduction,
  calculateEmployeeContributions,
  calculateEmploymentTaxCredit,
  calculateIrpef,
  calculateLowIncomeBenefit,
  calculateMunicipalTax,
  calculateNetSalary,
  calculateRegionalTax,
  calculateTaxableIncome,
  parseSalaryInput,
  validateSalaryInput,
} from '../lib/salaryCalculator';
import {
  ADDITIONAL_DEDUCTION_FIXED_AMOUNT,
  ADDITIONAL_DEDUCTION_FIXED_UPPER,
  ADDITIONAL_DEDUCTION_LOWER,
  ADDITIONAL_DEDUCTION_PHASE_OUT_UPPER,
  INPS_BASE_RATE,
  INPS_CEILING,
  INPS_SUPPLEMENTARY_RATE,
  INPS_SUPPLEMENTARY_THRESHOLD,
  MILAN_MUNICIPAL_EXEMPTION_THRESHOLD,
  MILAN_MUNICIPAL_RATE,
} from '../config/taxRules';

// ---------------------------------------------------------------------------
// 1. Normal Salary Values — comprehensive invariant check
// ---------------------------------------------------------------------------

describe('calculateNetSalary — standard RAL values', () => {
  const standardSalaries = [20_000, 28_000, 30_000, 40_000, 50_000, 75_000, 120_000];

  for (const ral of standardSalaries) {
    describe(`RAL €${ral.toLocaleString('en-GB')}`, () => {
      const result = calculateNetSalary(ral);

      it('annual net salary must not exceed gross salary', () => {
        expect(result.annualNetSalary).toBeLessThan(result.grossAnnualSalary);
      });

      it('total deductions must be positive', () => {
        expect(result.totalDeductions).toBeGreaterThan(0);
      });

      it('taxable income = gross − contributions', () => {
        expect(result.taxableIncome).toBeCloseTo(
          result.grossAnnualSalary - result.employeeContributions,
          1
        );
      });

      it('annual net = gross − total deductions', () => {
        expect(result.annualNetSalary).toBeCloseTo(
          result.grossAnnualSalary - result.totalDeductions,
          1
        );
      });

      it('monthly net = annual net / 12', () => {
        expect(result.monthlyNetSalary).toBeCloseTo(result.annualNetSalary / 12, 1);
      });

      it('net IRPEF must not be negative', () => {
        expect(result.netIrpef).toBeGreaterThanOrEqual(0);
      });

      it('employment tax credit must not be negative', () => {
        expect(result.employmentTaxCredit).toBeGreaterThanOrEqual(0);
      });

      it('low income benefit must not be negative', () => {
        expect(result.lowIncomeBenefit).toBeGreaterThanOrEqual(0);
      });

      it('additional employment deduction must not be negative', () => {
        expect(result.additionalEmploymentDeduction).toBeGreaterThanOrEqual(0);
      });

      it('low income benefit and additional deduction are mutually exclusive', () => {
        // They cannot both be non-zero for the same income
        const bothNonZero = result.lowIncomeBenefit > 0 && result.additionalEmploymentDeduction > 0;
        expect(bothNonZero).toBe(false);
      });
    });
  }
});

// ---------------------------------------------------------------------------
// 2. IRPEF Bracket Boundary Tests
// ---------------------------------------------------------------------------

describe('calculateIrpef — bracket boundaries', () => {
  it('income at exactly €28,000 — only 23% bracket applies', () => {
    const irpef = calculateIrpef(28_000);
    expect(irpef).toBeCloseTo(28_000 * 0.23, 2);
  });

  it('income just below €28,000 (€27,999) — only 23% bracket', () => {
    const irpef = calculateIrpef(27_999);
    expect(irpef).toBeCloseTo(27_999 * 0.23, 2);
  });

  it('income just above €28,000 (€28,001) — one euro in second bracket at 33%', () => {
    const irpef = calculateIrpef(28_001);
    const expected = 28_000 * 0.23 + 1 * 0.33;
    expect(irpef).toBeCloseTo(expected, 2);
  });

  it('income at exactly €50,000 — 23% + 33% brackets fully applied', () => {
    const irpef = calculateIrpef(50_000);
    const expected = 28_000 * 0.23 + (50_000 - 28_000) * 0.33;
    expect(irpef).toBeCloseTo(expected, 2);
  });

  it('income just below €50,000 (€49,999) — still only 23% + 33%', () => {
    const irpef = calculateIrpef(49_999);
    const expected = 28_000 * 0.23 + (49_999 - 28_000) * 0.33;
    expect(irpef).toBeCloseTo(expected, 2);
  });

  it('income just above €50,000 (€50,001) — one euro in 43% bracket', () => {
    const irpef = calculateIrpef(50_001);
    const expected = 28_000 * 0.23 + (50_000 - 28_000) * 0.33 + 1 * 0.43;
    expect(irpef).toBeCloseTo(expected, 2);
  });
});

// ---------------------------------------------------------------------------
// 3. INPS Contribution Boundary Tests
// ---------------------------------------------------------------------------

describe('calculateEmployeeContributions — INPS thresholds', () => {
  it('income below supplementary threshold — only base 9.19%', () => {
    const ral = 40_000;
    const expected = ral * INPS_BASE_RATE;
    expect(calculateEmployeeContributions(ral)).toBeCloseTo(expected, 2);
  });

  it('income at exactly the supplementary threshold (€56,224) — only base rate', () => {
    const ral = INPS_SUPPLEMENTARY_THRESHOLD;
    const expected = ral * INPS_BASE_RATE;
    expect(calculateEmployeeContributions(ral)).toBeCloseTo(expected, 2);
  });

  it('income above supplementary threshold (€60,000) — base + 1% supplement', () => {
    const ral = 60_000;
    const base = ral * INPS_BASE_RATE;
    const supplement = (ral - INPS_SUPPLEMENTARY_THRESHOLD) * INPS_SUPPLEMENTARY_RATE;
    expect(calculateEmployeeContributions(ral)).toBeCloseTo(base + supplement, 2);
  });

  it('income at exactly the ceiling (€122,295) — contributions capped', () => {
    const ral = INPS_CEILING;
    const base = ral * INPS_BASE_RATE;
    const supplement = (ral - INPS_SUPPLEMENTARY_THRESHOLD) * INPS_SUPPLEMENTARY_RATE;
    expect(calculateEmployeeContributions(ral)).toBeCloseTo(base + supplement, 2);
  });

  it('income above the ceiling (€150,000) — capped at €122,295 contributions', () => {
    const contribAt150k = calculateEmployeeContributions(150_000);
    const contribAtCeiling = calculateEmployeeContributions(INPS_CEILING);
    expect(contribAt150k).toBeCloseTo(contribAtCeiling, 2);
  });
});

// ---------------------------------------------------------------------------
// 4. Art. 13 Employment Tax Credit Boundary Tests
// ---------------------------------------------------------------------------

describe('calculateEmploymentTaxCredit — Art. 13 boundaries', () => {
  it('income ≤ €15,000 — fixed credit of €1,955', () => {
    expect(calculateEmploymentTaxCredit(15_000)).toBeCloseTo(1_955, 2);
    expect(calculateEmploymentTaxCredit(8_000)).toBeCloseTo(1_955, 2);
  });

  it('income at €15,001 — enters mid band (credit slightly below €3,100)', () => {
    const credit = calculateEmploymentTaxCredit(15_001);
    expect(credit).toBeLessThan(1_955 + 1_190);
    expect(credit).toBeGreaterThan(1_910);
  });

  it('income at €28,000 — upper end of mid band (credit ≈ €1,910)', () => {
    const credit = calculateEmploymentTaxCredit(28_000);
    expect(credit).toBeCloseTo(1_910, 1);
  });

  it('income at €28,001 — enters upper band, credit < €1,910', () => {
    const credit = calculateEmploymentTaxCredit(28_001);
    const expected = 1_910 * ((50_000 - 28_001) / 22_000);
    expect(credit).toBeCloseTo(expected, 2);
  });

  it('income at €50,000 — credit is exactly €0', () => {
    expect(calculateEmploymentTaxCredit(50_000)).toBeCloseTo(0, 2);
  });

  it('income above €50,000 — credit remains €0', () => {
    expect(calculateEmploymentTaxCredit(80_000)).toBe(0);
    expect(calculateEmploymentTaxCredit(120_000)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 5. Cuneo Fiscale — Low-Income Benefit Threshold Tests (≤ €20,000)
// ---------------------------------------------------------------------------

describe('calculateLowIncomeBenefit — thresholds', () => {
  it('income above €20,000 — no benefit', () => {
    expect(calculateLowIncomeBenefit(20_001)).toBe(0);
    expect(calculateLowIncomeBenefit(25_000)).toBe(0);
    expect(calculateLowIncomeBenefit(40_000)).toBe(0);
  });

  it('income at exactly €20,000 — 4.8% tier applies (tier covers €15,001–€20,000 inclusive)', () => {
    // The 4.8% tier upperBound is €20,000 (inclusive).
    // Benefit = €20,000 × 4.8% = €960.
    expect(calculateLowIncomeBenefit(20_000)).toBeCloseTo(20_000 * 0.048, 2);
  });

  it('income at €20,001 — above the ceiling, no benefit', () => {
    // Strictly above LOW_INCOME_BENEFIT_CEILING → zero.
    expect(calculateLowIncomeBenefit(20_001)).toBe(0);
  });

  it('income €19,999 — 4.8% tier applies (up to €20,000)', () => {
    const benefit = calculateLowIncomeBenefit(19_999);
    expect(benefit).toBeCloseTo(19_999 * 0.048, 2);
  });

  it('income €15,000 — 5.3% tier applies', () => {
    // €15,000 sits at the boundary of the 5.3% tier (8,501–15,000)
    const benefit = calculateLowIncomeBenefit(15_000);
    expect(benefit).toBeCloseTo(15_000 * 0.053, 2);
  });

  it('income €15,001 — 4.8% tier applies', () => {
    const benefit = calculateLowIncomeBenefit(15_001);
    expect(benefit).toBeCloseTo(15_001 * 0.048, 2);
  });

  it('income €8,500 — 7.1% tier applies', () => {
    const benefit = calculateLowIncomeBenefit(8_500);
    expect(benefit).toBeCloseTo(8_500 * 0.071, 2);
  });

  it('income €8,501 — 5.3% tier applies', () => {
    const benefit = calculateLowIncomeBenefit(8_501);
    expect(benefit).toBeCloseTo(8_501 * 0.053, 2);
  });

  it('income €10,000 — 5.3% tier', () => {
    expect(calculateLowIncomeBenefit(10_000)).toBeCloseTo(10_000 * 0.053, 2);
  });

  it('returns non-negative values for all tested incomes', () => {
    [0, 1000, 8500, 10000, 15000, 19999, 20000].forEach((ral) => {
      expect(calculateLowIncomeBenefit(ral)).toBeGreaterThanOrEqual(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 6. Cuneo Fiscale — Additional Employment Deduction Threshold Tests
// ---------------------------------------------------------------------------

describe('calculateAdditionalEmploymentDeduction — thresholds', () => {
  it('income at €20,000 — boundary: exactly zero deduction', () => {
    expect(calculateAdditionalEmploymentDeduction(20_000)).toBe(0);
    expect(calculateAdditionalEmploymentDeduction(ADDITIONAL_DEDUCTION_LOWER)).toBe(0);
  });

  it('income at €20,001 — fixed deduction of €1,000 begins', () => {
    expect(calculateAdditionalEmploymentDeduction(20_001)).toBeCloseTo(
      ADDITIONAL_DEDUCTION_FIXED_AMOUNT,
      2
    );
  });

  it('income €25,000 — fixed €1,000 deduction', () => {
    expect(calculateAdditionalEmploymentDeduction(25_000)).toBeCloseTo(
      ADDITIONAL_DEDUCTION_FIXED_AMOUNT,
      2
    );
  });

  it('income at exactly €32,000 — upper bound of fixed €1,000 band', () => {
    expect(calculateAdditionalEmploymentDeduction(32_000)).toBeCloseTo(
      ADDITIONAL_DEDUCTION_FIXED_AMOUNT,
      2
    );
    expect(calculateAdditionalEmploymentDeduction(ADDITIONAL_DEDUCTION_FIXED_UPPER)).toBeCloseTo(
      ADDITIONAL_DEDUCTION_FIXED_AMOUNT,
      2
    );
  });

  it('income at €32,001 — deduction begins tapering from €1,000', () => {
    const deduction = calculateAdditionalEmploymentDeduction(32_001);
    const expected = 1_000 * ((40_000 - 32_001) / 8_000);
    expect(deduction).toBeCloseTo(expected, 3);
    expect(deduction).toBeLessThan(ADDITIONAL_DEDUCTION_FIXED_AMOUNT);
  });

  it('income €36,000 — mid-taper example: €1,000 × [(40,000 − 36,000) / 8,000] = €500', () => {
    const deduction = calculateAdditionalEmploymentDeduction(36_000);
    expect(deduction).toBeCloseTo(500, 2);
  });

  it('income at €36,324 — calculated using gross / modeled total income basis: €459.50', () => {
    const deduction = calculateAdditionalEmploymentDeduction(36_324);
    const expected = 1_000 * ((40_000 - 36_324) / 8_000);
    expect(deduction).toBeCloseTo(expected, 2);
    expect(deduction).toBeCloseTo(459.50, 2);
  });

  it('income at €39,999.99 — just below phase-out limit', () => {
    const deduction = calculateAdditionalEmploymentDeduction(39_999.99);
    const expected = 1_000 * ((40_000 - 39_999.99) / 8_000);
    expect(deduction).toBeCloseTo(expected, 4);
    expect(deduction).toBeGreaterThan(0);
  });

  it('income at exactly €40,000 — deduction is €0 (must NOT be €459.50)', () => {
    expect(calculateAdditionalEmploymentDeduction(40_000)).toBe(0);
    expect(calculateAdditionalEmploymentDeduction(ADDITIONAL_DEDUCTION_PHASE_OUT_UPPER)).toBe(0);
  });

  it('income at €40,001 — above €40,000 threshold, deduction is €0', () => {
    expect(calculateAdditionalEmploymentDeduction(40_001)).toBe(0);
  });

  it('income above €40,000 — deduction is zero', () => {
    expect(calculateAdditionalEmploymentDeduction(50_000)).toBe(0);
    expect(calculateAdditionalEmploymentDeduction(75_000)).toBe(0);
  });

  it('returns non-negative values for all tested incomes', () => {
    [0, 20000, 20001, 25000, 32000, 32001, 36324, 39999.99, 40000, 40001, 50000].forEach((income) => {
      expect(calculateAdditionalEmploymentDeduction(income)).toBeGreaterThanOrEqual(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 7. Milan Municipal Tax Boundary Tests
// ---------------------------------------------------------------------------

describe('calculateMunicipalTax — Milan exemption threshold (SOGLIA, not franchigia)', () => {
  it('income at exactly €23,000 — exempt (returns 0)', () => {
    expect(calculateMunicipalTax(MILAN_MUNICIPAL_EXEMPTION_THRESHOLD)).toBe(0);
  });

  it('income below €23,000 — exempt (returns 0)', () => {
    expect(calculateMunicipalTax(20_000)).toBe(0);
  });

  it('income at €23,001 — 0.8% applies to FULL taxable income (not just excess)', () => {
    const income = 23_001;
    // The threshold is a soglia (not a franchigia): 0.8% on the ENTIRE income
    expect(calculateMunicipalTax(income)).toBeCloseTo(income * MILAN_MUNICIPAL_RATE, 2);
  });

  it('income at €40,000 — 0.8% on full €40,000', () => {
    expect(calculateMunicipalTax(40_000)).toBeCloseTo(40_000 * MILAN_MUNICIPAL_RATE, 2);
  });

  it('soglia nature verified: tax at €23,001 is significantly more than at €23,000', () => {
    const taxAtThreshold = calculateMunicipalTax(23_000);
    const taxJustAbove = calculateMunicipalTax(23_001);
    expect(taxAtThreshold).toBe(0);
    expect(taxJustAbove).toBeCloseTo(23_001 * 0.008, 2);
    // The jump demonstrates the soglia (not franchigia) nature
    expect(taxJustAbove).toBeGreaterThan(100);
  });
});

// ---------------------------------------------------------------------------
// 8. Input Validation Tests
// ---------------------------------------------------------------------------

describe('validateSalaryInput', () => {
  it('empty string → invalid', () => {
    expect(validateSalaryInput('').valid).toBe(false);
  });

  it('whitespace only → invalid', () => {
    expect(validateSalaryInput('   ').valid).toBe(false);
  });

  it('zero → invalid', () => {
    expect(validateSalaryInput('0').valid).toBe(false);
  });

  it('negative value → invalid', () => {
    expect(validateSalaryInput('-1000').valid).toBe(false);
  });

  it('non-numeric string → invalid', () => {
    expect(validateSalaryInput('abc').valid).toBe(false);
  });

  it('valid integer → valid', () => {
    expect(validateSalaryInput('40000').valid).toBe(true);
  });

  it('valid with comma thousands separator → valid', () => {
    expect(validateSalaryInput('40,000').valid).toBe(true);
  });

  it('valid with euro symbol → valid', () => {
    expect(validateSalaryInput('€ 40,000').valid).toBe(true);
  });

  it('decimal value → valid', () => {
    expect(validateSalaryInput('35000.50').valid).toBe(true);
  });

  it('very large value (> 10,000,000) → invalid', () => {
    expect(validateSalaryInput('15000000').valid).toBe(false);
  });
});

describe('parseSalaryInput', () => {
  it('parses plain integer', () => {
    expect(parseSalaryInput('40000')).toBe(40_000);
  });

  it('parses comma-formatted value', () => {
    expect(parseSalaryInput('40,000')).toBe(40_000);
  });

  it('parses euro-prefixed value', () => {
    expect(parseSalaryInput('€ 40,000')).toBe(40_000);
  });
});

// ---------------------------------------------------------------------------
// 9. Mathematical Invariants — for every test salary
// ---------------------------------------------------------------------------

describe('Mathematical invariants', () => {
  const testSalaries = [
    8_000, 10_000, 15_000, 20_000, 23_000, 28_000, 30_000, 32_000, 40_000,
    50_000, 56_224, 75_000, 100_000, 120_000, 122_295,
  ];

  for (const ral of testSalaries) {
    describe(`RAL €${ral.toLocaleString('en-GB')}`, () => {
      const r = calculateNetSalary(ral);

      it('annual net < gross annual', () => {
        expect(r.annualNetSalary).toBeLessThan(r.grossAnnualSalary);
      });

      it('total deductions > 0', () => {
        expect(r.totalDeductions).toBeGreaterThan(0);
      });

      it('taxable income = gross − contributions (within 1 cent)', () => {
        expect(Math.abs(r.taxableIncome - (r.grossAnnualSalary - r.employeeContributions))).toBeLessThan(0.02);
      });

      it('annual net = gross − total deductions (within 1 cent)', () => {
        expect(Math.abs(r.annualNetSalary - (r.grossAnnualSalary - r.totalDeductions))).toBeLessThan(0.02);
      });

      it('monthly net = annual net / 12 (within 1 cent)', () => {
        expect(Math.abs(r.monthlyNetSalary - r.annualNetSalary / 12)).toBeLessThan(0.02);
      });

      it('net IRPEF ≥ 0', () => {
        expect(r.netIrpef).toBeGreaterThanOrEqual(0);
      });

      it('low income benefit and additional deduction are mutually exclusive', () => {
        expect(r.lowIncomeBenefit > 0 && r.additionalEmploymentDeduction > 0).toBe(false);
      });
    });
  }
});

// ---------------------------------------------------------------------------
// 10. Regional Tax Sanity Checks
// ---------------------------------------------------------------------------

describe('calculateRegionalTax — Lombardy brackets', () => {
  it('income €10,000 — only first bracket 1.23%', () => {
    expect(calculateRegionalTax(10_000)).toBeCloseTo(10_000 * 0.0123, 2);
  });

  it('income €20,000 — spans first and second brackets', () => {
    const expected = 15_000 * 0.0123 + 5_000 * 0.0158;
    expect(calculateRegionalTax(20_000)).toBeCloseTo(expected, 2);
  });

  it('income €50,000 — spans first three brackets', () => {
    const expected =
      15_000 * 0.0123 +
      (28_000 - 15_000) * 0.0158 +
      (50_000 - 28_000) * 0.0172;
    expect(calculateRegionalTax(50_000)).toBeCloseTo(expected, 2);
  });

  it('income €60,000 — spans all four brackets (top bracket over €50,000 at 1.73%)', () => {
    const expected =
      15_000 * 0.0123 +
      (28_000 - 15_000) * 0.0158 +
      (50_000 - 28_000) * 0.0172 +
      (60_000 - 50_000) * 0.0173;
    expect(calculateRegionalTax(60_000)).toBeCloseTo(expected, 2);
  });
});

// ---------------------------------------------------------------------------
// 11. calculateTaxableIncome
// ---------------------------------------------------------------------------

describe('calculateTaxableIncome', () => {
  it('gross − contributions = taxable income', () => {
    expect(calculateTaxableIncome(40_000, 3_000)).toBe(37_000);
  });
});

// ---------------------------------------------------------------------------
// 12. Mutual exclusivity of cuneo fiscale measures
// ---------------------------------------------------------------------------

describe('Cuneo fiscale — mutual exclusivity', () => {
  it('income ≤ €20,000 — only low income benefit, no additional deduction', () => {
    const r = calculateNetSalary(18_000);
    expect(r.lowIncomeBenefit).toBeGreaterThan(0);
    expect(r.additionalEmploymentDeduction).toBe(0);
  });

  it('income €25,000 — only additional deduction, no low income benefit', () => {
    const r = calculateNetSalary(25_000);
    expect(r.lowIncomeBenefit).toBe(0);
    expect(r.additionalEmploymentDeduction).toBeCloseTo(1_000, 2);
  });

  it('income > €40,000 — neither benefit applies', () => {
    const r = calculateNetSalary(50_000);
    expect(r.lowIncomeBenefit).toBe(0);
    expect(r.additionalEmploymentDeduction).toBe(0);
  });
});
