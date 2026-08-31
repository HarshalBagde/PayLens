/**
 * Assumptions — PayLens
 *
 * Secondary collapsible panel detailing the benchmark profile assumptions
 * and scope of the 2026 Milan salary estimation model.
 */

import { useState } from 'react';

const ASSUMPTION_ITEMS = [
  'Standard permanent private-sector employment (CCNL industry / services)',
  'Full-year employment (365 days) with a single income source',
  'Resident in Milan (Comune di Milano), Lombardy region',
  'Single taxpayer with no dependants (no spouse or children tax credits)',
  'Employee social-security contributions using a 9.19% standard FPLD assumption',
  '2026 Italian tax rules (national IRPEF, regional, and municipal surcharges)',
  'Monthly take-home estimate based on annual net divided by 12',
];

const EXCLUDED_FACTORS = [
  'Sector-specific CCNL funds or supplemental healthcare schemes',
  'Severance treatment (TFR) accrued separately',
  'Variable bonuses, stock options, or welfare vouchers',
  'Special tax regimes (e.g. regime forfettario or impatriati relief)',
  '13th / 14th month seasonal payroll timing adjustments',
];

export function Assumptions() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="accordion-box" id="assumptions-accordion">
      <button
        id="assumptions-toggle-btn"
        type="button"
        className="accordion-header-btn"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="assumptions-content-panel"
      >
        <div className="accordion-btn-left">
          <div>
            <span className="accordion-btn-title">Calculation assumptions</span>
            <span style={{ margin: '0 0.35rem', color: '#475569' }}>·</span>
            <span className="accordion-btn-sub">Standard employment benchmark</span>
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
        <div id="assumptions-content-panel" className="accordion-content-body">
          <div>
            <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.4rem' }}>
              Standard Profile Assumptions
            </p>
            <ul className="assumption-list">
              {ASSUMPTION_ITEMS.map((item) => (
                <li key={item} className="assumption-item">
                  <span className="bullet-dash" aria-hidden="true">—</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ borderTop: '1px solid #1a2233', paddingTop: '0.75rem' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
              Excluded from this model
            </p>
            <ul className="assumption-list">
              {EXCLUDED_FACTORS.map((item) => (
                <li key={item} className="assumption-item" style={{ color: '#64748b' }}>
                  <span style={{ color: '#475569' }} aria-hidden="true">✕</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
