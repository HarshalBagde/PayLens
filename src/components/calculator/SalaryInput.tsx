/**
 * SalaryInput — PayLens
 *
 * Provides a clear, tactile input for the user's Gross Annual Salary (RAL)
 * with quick preset options, keyboard navigation, and inline validation.
 */

import { useState, useCallback, useRef } from 'react';
import { parseSalaryInput, validateSalaryInput } from '../../lib/salaryCalculator';

interface SalaryInputProps {
  onCalculate: (grossSalary: number) => void;
  initialSalary?: number;
}

const PRESET_SALARIES = [
  { label: '€20k', value: 20_000 },
  { label: '€30k', value: 30_000 },
  { label: '€40k', value: 40_000 },
  { label: '€50k', value: 50_000 },
  { label: '€75k', value: 75_000 },
  { label: '€120k', value: 120_000 },
];

export function SalaryInput({ onCalculate, initialSalary }: SalaryInputProps) {
  const [rawValue, setRawValue] = useState(
    initialSalary ? initialSalary.toString() : ''
  );
  const [displayValue, setDisplayValue] = useState(
    initialSalary
      ? initialSalary.toLocaleString('en-GB', { maximumFractionDigits: 2 })
      : ''
  );
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const formatForDisplay = (value: number): string =>
    value.toLocaleString('en-GB', { maximumFractionDigits: 2 });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setRawValue(raw);
    setDisplayValue(raw);
    if (error) setError(null);
  }, [error]);

  const handleBlur = useCallback(() => {
    const validation = validateSalaryInput(rawValue);
    if (validation.valid) {
      const parsed = parseSalaryInput(rawValue);
      setDisplayValue(formatForDisplay(parsed));
    }
  }, [rawValue]);

  const handleFocus = useCallback(() => {
    setDisplayValue(rawValue);
  }, [rawValue]);

  const triggerCalculate = useCallback(
    (valueToUse: string) => {
      const validation = validateSalaryInput(valueToUse);
      if (!validation.valid) {
        setError(validation.message);
        inputRef.current?.focus();
        return;
      }
      setError(null);
      const parsed = parseSalaryInput(valueToUse);
      setDisplayValue(formatForDisplay(parsed));
      onCalculate(parsed);
    },
    [onCalculate]
  );

  const handleSubmit = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      triggerCalculate(rawValue);
    },
    [rawValue, triggerCalculate]
  );

  const handleSelectPreset = (presetValue: number) => {
    const strVal = presetValue.toString();
    setRawValue(strVal);
    setDisplayValue(formatForDisplay(presetValue));
    setError(null);
    onCalculate(presetValue);
  };

  const parsedCurrentVal = parseFloat(rawValue.replace(/,/g, ''));

  return (
    <form onSubmit={handleSubmit} className="input-group" aria-label="Salary estimation form">
      <label htmlFor="salary-input" className="input-label">
        Annual gross salary (RAL)
      </label>

      <div className="input-field-wrapper">
        <span className="input-currency-prefix" aria-hidden="true">
          €
        </span>
        <input
          ref={inputRef}
          id="salary-input"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className={`salary-text-input${error ? ' input-has-error' : ''}`}
          placeholder="40,000"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          aria-label="Annual gross salary in euros"
          aria-describedby={error ? 'salary-error-msg' : 'salary-presets-label'}
          aria-invalid={!!error}
        />
      </div>

      {error && (
        <p id="salary-error-msg" className="input-error-text" role="alert">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}

      {/* Presets */}
      <div className="preset-chips-container" id="salary-presets-label">
        <span className="preset-chip-label">Quick test:</span>
        {PRESET_SALARIES.map((preset) => (
          <button
            key={preset.value}
            type="button"
            className={`preset-chip${
              parsedCurrentVal === preset.value ? ' chip-active' : ''
            }`}
            onClick={() => handleSelectPreset(preset.value)}
            aria-label={`Calculate for €${preset.value.toLocaleString('en-GB')}`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <button
        id="calculate-btn"
        type="submit"
        className="btn-calculate"
        aria-label="Calculate take-home breakdown"
      >
        See take-home breakdown
      </button>
    </form>
  );
}
