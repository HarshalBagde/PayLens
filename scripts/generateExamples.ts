#!/usr/bin/env node
/**
 * Script to generate calculation examples for CALCULATION_EXAMPLES.md.
 * Run with: npx tsx scripts/generateExamples.ts
 */

import { calculateNetSalary } from '../src/lib/salaryCalculator.ts';

const salaries = [20_000, 28_000, 30_000, 40_000, 50_000, 75_000, 120_000];

function fmt(n: number): string {
  return '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

for (const ral of salaries) {
  const r = calculateNetSalary(ral);
  console.log(`\n## RAL ${fmt(ral)}`);
  console.log(`| Item | Amount |`);
  console.log(`|---|---|`);
  console.log(`| Gross Annual Salary (RAL) | ${fmt(r.grossAnnualSalary)} |`);
  console.log(`| Employee INPS Contributions | −${fmt(r.employeeContributions)} |`);
  console.log(`| Taxable Income | ${fmt(r.taxableIncome)} |`);
  console.log(`| Gross IRPEF | −${fmt(r.grossIrpef)} |`);
  console.log(`| Art. 13 Employment Tax Credit | +${fmt(r.employmentTaxCredit)} |`);
  if (r.lowIncomeBenefit > 0) {
    console.log(`| Cuneo Fiscale — Low-Income Benefit | +${fmt(r.lowIncomeBenefit)} |`);
  }
  if (r.additionalEmploymentDeduction > 0) {
    console.log(`| Cuneo Fiscale — Additional Deduction | +${fmt(r.additionalEmploymentDeduction)} |`);
  }
  console.log(`| Net IRPEF | −${fmt(r.netIrpef)} |`);
  console.log(`| Lombardy Regional Surcharge | −${fmt(r.regionalTax)} |`);
  console.log(`| Milan Municipal Surcharge | −${fmt(r.municipalTax)} |`);
  console.log(`| **Total Deductions** | **−${fmt(r.totalDeductions)}** |`);
  console.log(`| **Estimated Annual Net** | **${fmt(r.annualNetSalary)}** |`);
  console.log(`| **Estimated Monthly Net** | **${fmt(r.monthlyNetSalary)}** |`);
}
