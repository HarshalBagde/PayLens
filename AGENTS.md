# AGENTS.md — Workspace Guidelines & Ponytail Conventions

## Ponytail Ruleset (Always-On)
Official Source: [https://github.com/DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)

### Core Rule: "The best code is the code you never wrote."

All agent contributions in this repository must follow the Ponytail decision ladder:
1. **Does this need to exist? (YAGNI)** — Skip unnecessary code.
2. **Already in codebase?** — Reuse existing components, functions, and types.
3. **Standard library?** — Use built-in TypeScript/JavaScript features.
4. **Native platform?** — Use native browser/HTML5/CSS features instead of extra libraries.
5. **Installed dependency?** — Use packages already in `package.json`.
6. **Can it be one line?** — Keep it direct and simple.
7. **Minimum new code** — Write only the minimal necessary, maintainable code.

### Critical Domain Invariant — FROZEN & PROTECTED
The Italian tax calculation engine (`src/config/taxRules.ts`, `src/lib/salaryCalculator.ts`, `src/tests/salaryCalculator.test.ts`, `TAX_AUDIT.md`, `CALCULATION_EXAMPLES.md`) represents audited and verified 2026 legal rules.

- **NO unauthorized changes:** Do not modify rates, thresholds, formulas, income bases, or calculation order without explicit user request.
- **NO reinterpretation:** Never "optimize", simplify, or refactor the tax engine using Ponytail without explicit user approval.
- **240 Tests Baseline:** The 240 passing tests serve as a strict regression baseline.
- **Required Warning:** Before modifying any tax rule, explicitly output: `"Tax-model change detected — explicit approval required."`

### Verification Requirement
After every change:
- Run `npm test` (all 240+ tests must pass)
- Run `npx tsc --noEmit` & `npm run build`
