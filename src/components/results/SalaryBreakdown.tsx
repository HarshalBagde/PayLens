/**
 * SalaryBreakdown — PayLens
 *
 * Presents the salary calculation as a clear sequential narrative:
 * Gross Salary → Social Security (INPS) → Taxable Base → National IRPEF → Local Taxes → Take-Home Pay.
 * Includes short, human-readable explanations for all payroll terms.
 */

import type { SalaryCalculationResult } from '../../types/salary';

interface SalaryBreakdownProps {
  result: SalaryCalculationResult;
}

function formatEur(value: number): string {
  return value.toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function SalaryBreakdown({ result }: SalaryBreakdownProps) {
  return (
    <section aria-labelledby="breakdown-heading" className="story-container">
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
        <h2 id="breakdown-heading" style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', letterSpacing: '-0.01em' }}>
          Where your salary goes
        </h2>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
          Full 2026 Milan breakdown
        </span>
      </div>

      {/* ── Step 1: Starting Gross & Social Security ─────────────────────────── */}
      <div className="story-step">
        <div className="story-step-header">
          <div className="story-step-title-wrap">
            <span className="story-step-badge" aria-hidden="true">1</span>
            <span className="story-step-title">Social Security Contributions (INPS)</span>
          </div>
          <span className="story-step-amount val-deduction">
            − €{formatEur(result.employeeContributions)}
          </span>
        </div>

        <div className="story-step-body">
          <div className="breakdown-line">
            <div className="breakdown-line-info">
              <span className="breakdown-line-name">Gross Annual Salary (RAL)</span>
              <span className="breakdown-line-desc">
                Your agreed contract compensation before taxes and deductions.
              </span>
            </div>
            <span className="breakdown-line-value val-neutral">
              €{formatEur(result.grossAnnualSalary)}
            </span>
          </div>

          <div className="breakdown-line">
            <div className="breakdown-line-info">
              <span className="breakdown-line-name">Employee Social Security (INPS)</span>
              <span className="breakdown-line-desc">
                Employee social-security contribution. This prototype uses a 9.19% standard FPLD assumption.
                {result.grossAnnualSalary > 56_224 && ' Includes 1% supplement above €56,224.'}
              </span>
            </div>
            <span className="breakdown-line-value val-deduction">
              − €{formatEur(result.employeeContributions)}
            </span>
          </div>

          <div className="breakdown-line" style={{ background: '#0e131f', margin: '0.25rem -0.5rem -0.25rem', padding: '0.5rem 0.5rem', borderRadius: '6px' }}>
            <div className="breakdown-line-info">
              <span className="breakdown-line-name" style={{ color: '#93c5fd', fontWeight: 600 }}>
                Taxable Income (Reddito Imponibile)
              </span>
              <span className="breakdown-line-desc">
                Gross salary minus deductible INPS contributions (the base for IRPEF).
              </span>
            </div>
            <span className="breakdown-line-value" style={{ color: '#93c5fd' }}>
              €{formatEur(result.taxableIncome)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Step 2: National Personal Income Tax (IRPEF) ──────────────────────── */}
      <div className="story-step">
        <div className="story-step-header">
          <div className="story-step-title-wrap">
            <span className="story-step-badge" aria-hidden="true">2</span>
            <span className="story-step-title">National Income Tax (Net IRPEF)</span>
          </div>
          <span className="story-step-amount val-deduction">
            − €{formatEur(result.netIrpef)}
          </span>
        </div>

        <div className="story-step-body">
          <div className="breakdown-line">
            <div className="breakdown-line-info">
              <span className="breakdown-line-name">Gross IRPEF</span>
              <span className="breakdown-line-desc">
                Progressive brackets on taxable income (23% up to €28k, 33% from €28k–€50k, 43% above €50k).
              </span>
            </div>
            <span className="breakdown-line-value val-deduction">
              − €{formatEur(result.grossIrpef)}
            </span>
          </div>

          {result.employmentTaxCredit > 0 && (
            <div className="breakdown-line breakdown-line-sub">
              <div className="breakdown-line-info">
                <span className="breakdown-line-name" style={{ color: '#34d399' }}>
                  + Employment Tax Credit (Art. 13 TUIR)
                </span>
                <span className="breakdown-line-desc">
                  Statutory tax relief for permanent employees that reduces your IRPEF.
                </span>
              </div>
              <span className="breakdown-line-value val-credit">
                + €{formatEur(result.employmentTaxCredit)}
              </span>
            </div>
          )}

          {result.lowIncomeBenefit > 0 && (
            <div className="breakdown-line breakdown-line-sub">
              <div className="breakdown-line-info">
                <span className="breakdown-line-name" style={{ color: '#34d399' }}>
                  + Low-Income Benefit (Cuneo Fiscale ≤ €20k)
                </span>
                <span className="breakdown-line-desc">
                  Statutory tax relief on employment income (Law 207/2024).
                </span>
              </div>
              <span className="breakdown-line-value val-credit">
                + €{formatEur(result.lowIncomeBenefit)}
              </span>
            </div>
          )}

          {result.additionalEmploymentDeduction > 0 && (
            <div className="breakdown-line breakdown-line-sub">
              <div className="breakdown-line-info">
                <span className="breakdown-line-name" style={{ color: '#34d399' }}>
                  + Additional Deduction (Cuneo Fiscale €20k–€40k)
                </span>
                <span className="breakdown-line-desc">
                  Additional tax relief on total income (Law 207/2024).
                </span>
              </div>
              <span className="breakdown-line-value val-credit">
                + €{formatEur(result.additionalEmploymentDeduction)}
              </span>
            </div>
          )}

          <div className="breakdown-line" style={{ borderTop: '1px solid #1f2738', paddingTop: '0.5rem', marginTop: '0.25rem' }}>
            <div className="breakdown-line-info">
              <span className="breakdown-line-name" style={{ fontWeight: 600 }}>
                Net IRPEF Due
              </span>
              <span className="breakdown-line-desc">
                Gross tax minus all statutory deductions and credits.
              </span>
            </div>
            <span className="breakdown-line-value val-deduction" style={{ fontWeight: 700 }}>
              − €{formatEur(result.netIrpef)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Step 3: Local Surcharges (Lombardy & Milan) ───────────────────────── */}
      <div className="story-step">
        <div className="story-step-header">
          <div className="story-step-title-wrap">
            <span className="story-step-badge" aria-hidden="true">3</span>
            <span className="story-step-title">Regional &amp; Municipal Surcharges</span>
          </div>
          <span className="story-step-amount val-deduction">
            − €{formatEur(result.regionalTax + result.municipalTax)}
          </span>
        </div>

        <div className="story-step-body">
          <div className="breakdown-line">
            <div className="breakdown-line-info">
              <span className="breakdown-line-name">Lombardy Regional Tax</span>
              <span className="breakdown-line-desc">
                Progressive regional surcharge (1.23% to 1.73% on taxable income).
              </span>
            </div>
            <span className="breakdown-line-value val-deduction">
              − €{formatEur(result.regionalTax)}
            </span>
          </div>

          <div className="breakdown-line">
            <div className="breakdown-line-info">
              <span className="breakdown-line-name">Milan Municipal Tax</span>
              <span className="breakdown-line-desc">
                {result.taxableIncome <= 23_000
                  ? 'Exempt (taxable income ≤ €23,000 threshold).'
                  : '0.80% flat on taxable income (above the €23,000 threshold).'}
              </span>
            </div>
            <span className="breakdown-line-value val-deduction">
              {result.municipalTax === 0 ? '€0.00 (Exempt)' : `− €${formatEur(result.municipalTax)}`}
            </span>
          </div>
        </div>
      </div>

      {/* ── Summary Card: Total Deductions & Take-Home ────────────────────────── */}
      <div className="panel" style={{ background: '#131926', border: '1px solid #222d42' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Total deductions (Taxes + INPS)</span>
            <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f87171', fontVariantNumeric: 'tabular-nums' }}>
              − €{formatEur(result.totalDeductions)}
            </span>
          </div>

          <div style={{ height: '1px', background: '#1e293b' }} />

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>
                Estimated Take-Home Pay
              </span>
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.1rem' }}>
                Net annual salary after all national and local deductions
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', fontVariantNumeric: 'tabular-nums' }}>
                €{formatEur(result.annualNetSalary)}
              </span>
              <p style={{ fontSize: '0.8rem', color: '#93c5fd', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
                €{formatEur(result.monthlyNetSalary)} / mo
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
