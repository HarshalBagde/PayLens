/**
 * PayLens — See where your salary goes.
 *
 * Salary transparency tool estimating Italian take-home pay from gross salary (RAL).
 * Designed with a calm, editorial, trustworthy aesthetic.
 *
 * Pure calculation logic is consumed strictly from src/lib/salaryCalculator.ts.
 */

import { useState, useCallback } from 'react';
import { calculateNetSalary } from './lib/salaryCalculator';
import { SalaryInput } from './components/calculator/SalaryInput';
import { SalarySummary } from './components/results/SalarySummary';
import { SalaryBreakdown } from './components/results/SalaryBreakdown';
import { Assumptions } from './components/information/Assumptions';
import { Methodology } from './components/information/Methodology';
import type { SalaryCalculationResult } from './types/salary';

export default function App() {
  const [result, setResult] = useState<SalaryCalculationResult | null>(null);

  const handleCalculate = useCallback((grossSalary: number) => {
    const calculated = calculateNetSalary(grossSalary);
    setResult(calculated);

    // Smoothly scroll results into view on mobile
    setTimeout(() => {
      document.getElementById('results-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 80);
  }, []);

  return (
    <div className="page-container">
      {/* ── Top Navigation Bar ────────────────────────────────────────────── */}
      <nav className="top-nav" aria-label="Main Navigation">
        <div className="brand-mark">
          <div className="brand-logo" aria-hidden="true">
            ⌖
          </div>
          <span className="brand-name">PayLens</span>
        </div>

        <div className="context-tag">
          <span className="context-dot" aria-hidden="true" />
          <span>2026 · Milan, Italy</span>
        </div>
      </nav>

      {/* ── Editorial Hero ────────────────────────────────────────────────── */}
      <header className="hero-header">
        <h1 className="hero-title">See where your salary goes.</h1>
        <p className="hero-description">
          Enter your annual gross salary and get a transparent estimate of your
          take-home pay based on a standard Milan employment scenario.
        </p>
      </header>

      {/* ── Input Panel ───────────────────────────────────────────────────── */}
      <section className="panel" style={{ marginBottom: '1.75rem' }} aria-label="Gross Salary Input">
        <SalaryInput
          onCalculate={handleCalculate}
          initialSalary={result ? result.grossAnnualSalary : undefined}
        />
      </section>

      {/* ── Results Narrative Section ─────────────────────────────────────── */}
      {result && (
        <main id="results-section" aria-live="polite" aria-label="Calculation results">
          {/* Monthly Take-Home Hero */}
          <SalarySummary result={result} />

          {/* Sequential Story Breakdown */}
          <SalaryBreakdown result={result} />

          {/* Secondary Context & Statutory References */}
          <div style={{ marginTop: '1.5rem' }}>
            <Assumptions />
            <Methodology />
          </div>

          {/* Plain Human Disclaimer */}
          <aside className="plain-disclaimer" role="note">
            <strong>Disclaimer:</strong> This is a simplified estimate for a
            standard private-sector employment scenario in Milan (2026). Your
            actual take-home pay may differ based on your specific contract,
            collective agreement (CCNL), benefits, individual deductions, and
            payroll timing.
          </aside>
        </main>
      )}

      {/* Initial state: secondary references accessible before calculation */}
      {!result && (
        <section style={{ marginTop: '1.5rem' }} aria-label="About the calculation">
          <Assumptions />
          <Methodology />

          <aside className="plain-disclaimer" role="note">
            <strong>Disclaimer:</strong> This is a simplified estimate for a
            standard employment scenario in Milan (2026). Actual net salary may
            vary depending on individual tax circumstances.
          </aside>
        </section>
      )}

      {/* ── Page Footer ───────────────────────────────────────────────────── */}
      <footer className="page-footer">
        <span>PayLens · Salary Transparency</span>
        <span>Based on 2026 Italian Tax Law</span>
      </footer>
    </div>
  );
}
