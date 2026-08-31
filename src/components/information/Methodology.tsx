/**
 * Methodology — PayLens
 *
 * Secondary collapsible explainer illustrating the step-by-step calculation
 * methodology and authoritative statutory references for 2026.
 */

import { useState } from 'react';
import { TAX_YEAR } from '../../config/taxRules';

interface Step {
  num: string;
  name: string;
  detail: string;
  ref: string;
}

const STEPS: Step[] = [
  {
    num: '1',
    name: 'Social Security (INPS)',
    detail: 'Employee social-security contribution. This prototype uses a 9.19% standard FPLD assumption on earnings up to the €122,295 ceiling (+1% on the portion over €56,224).',
    ref: 'INPS Circolare n. 6/2026',
  },
  {
    num: '2',
    name: 'Taxable Income Base',
    detail: 'Gross annual salary minus deductible INPS contributions forms the taxable income for all subsequent taxes.',
    ref: 'Reddito Imponibile = RAL − INPS',
  },
  {
    num: '3',
    name: 'National Income Tax (IRPEF)',
    detail: 'Progressive marginal tax applied on taxable income: 23% (≤€28k), 33% (€28k–€50k), and 43% (>€50k).',
    ref: 'Law No. 199/2025 (Budget Law 2026)',
  },
  {
    num: '4',
    name: 'Statutory Tax Relief (Detrazioni)',
    detail: 'Employment tax credit (Art. 13 TUIR) and cuneo fiscale relief reduce the gross IRPEF due.',
    ref: 'Art. 13 TUIR & Law 207/2024',
  },
  {
    num: '5',
    name: 'Local Surcharges (Lombardy & Milan)',
    detail: 'Progressive regional tax in Lombardy (1.23%–1.73%) plus Milan municipal tax (0.80%, exempt if taxable income ≤ €23,000).',
    ref: 'Regione Lombardia & Comune di Milano',
  },
];

export function Methodology() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="accordion-box" id="methodology-accordion">
      <button
        id="methodology-toggle-btn"
        type="button"
        className="accordion-header-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="methodology-content-panel"
      >
        <div className="accordion-btn-left">
          <div>
            <span className="accordion-btn-title">Calculation methodology</span>
            <span style={{ margin: '0 0.35rem', color: '#475569' }}>·</span>
            <span className="accordion-btn-sub">How PayLens computes take-home pay</span>
          </div>
        </div>
        <svg
          className={`accordion-chevron${isOpen ? ' is-open' : ''}`}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div id="methodology-content-panel" className="accordion-content-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {STEPS.map((s) => (
              <div key={s.num} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '20px',
                    height: '20px',
                    borderRadius: '4px',
                    background: '#1a2436',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#93c5fd',
                    flexShrink: 0,
                    marginTop: '0.1rem',
                  }}
                  aria-hidden="true"
                >
                  {s.num}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>
                      {s.name}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      ({s.ref})
                    </span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.15rem', lineHeight: 1.45 }}>
                    {s.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #1a2233', paddingTop: '0.75rem', fontSize: '0.75rem', color: '#64748b', lineHeight: 1.5 }}>
            All rates, brackets, and formulas are based on audited {TAX_YEAR} Italian statutory rules and verified against official sources (Agenzia delle Entrate, INPS, Regione Lombardia, Comune di Milano).
          </div>
        </div>
      )}
    </div>
  );
}
