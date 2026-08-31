/**
 * SalarySummary — PayLens
 *
 * Prominently presents the estimated monthly take-home pay as the primary hero,
 * accompanied by the annual net total and effective deduction breakdown.
 */

import type { SalaryCalculationResult } from '../../types/salary';

interface SalarySummaryProps {
  result: SalaryCalculationResult;
}

function formatEur(value: number): string {
  return value.toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function SalarySummary({ result }: SalarySummaryProps) {
  const takeHomePct = (
    (result.annualNetSalary / result.grossAnnualSalary) *
    100
  ).toFixed(1);
  const deductionsPct = (
    (result.totalDeductions / result.grossAnnualSalary) *
    100
  ).toFixed(1);

  return (
    <div className="takehome-hero" id="takehome-summary-hero">
      <p className="takehome-eyebrow">Estimated Take-Home Pay</p>

      {/* Monthly Net — The Hero */}
      <div className="takehome-monthly-row">
        <span
          className="takehome-monthly-amount"
          aria-label={`€${formatEur(result.monthlyNetSalary)} per month`}
        >
          €{formatEur(result.monthlyNetSalary)}
        </span>
        <span className="takehome-monthly-unit">/ month (12 payments)</span>
      </div>

      {/* Meta bar with annual total & rate */}
      <div className="takehome-meta-bar">
        <div className="takehome-annual">
          <span>Annual Net: </span>
          <span className="takehome-annual-bold">
            €{formatEur(result.annualNetSalary)}
          </span>
          <span style={{ color: '#64748b', marginLeft: '0.4rem' }}>
            (from €{formatEur(result.grossAnnualSalary)} RAL)
          </span>
        </div>

        <div className="takehome-rate-pill">
          <span style={{ color: '#34d399' }}>{takeHomePct}% take-home</span>
          <span style={{ color: '#475569' }}>·</span>
          <span style={{ color: '#f87171' }}>{deductionsPct}% deductions</span>
        </div>
      </div>
    </div>
  );
}
