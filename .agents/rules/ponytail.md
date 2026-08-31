# Ponytail Ruleset — Project-Wide Coding Guidelines
Source: https://github.com/DietrichGebert/ponytail
Author: Dietrich Gebert
Status: ACTIVE (Always-On Project Rule)

## Core Philosophy
> "The best code is the code you never wrote."

Ponytail enforces a minimal-change, YAGNI-driven, pragmatic development approach. Adopt the mindset of an efficient senior developer: solve the problem with the least amount of code, zero bloat, and maximum clarity.

---

## The Decision Ladder

Before writing any new code, climb this ladder and stop at the first rung that provides a working solution:

1. **Does this need to exist at all? (YAGNI)**
   - If the feature, abstraction, or helper isn't strictly necessary or explicitly requested, skip it.
   - Do not build for hypothetical future requirements.

2. **Is it already in the codebase?**
   - Inspect existing files, components, types, and utilities.
   - Reuse existing patterns and functions before introducing new ones.

3. **Does the standard library / language runtime do it?**
   - Use built-in JavaScript / TypeScript primitives and standard library methods (`Math`, `Array`, `Object`, `Intl`, `URL`, etc.).

4. **Does a native platform feature cover it?**
   - Use native browser/DOM features (e.g., standard HTML `<input>` types, CSS variables, native dialogs, Flexbox/Grid) instead of external widgets or excessive wrappers.

5. **Does an already-installed dependency solve it?**
   - Leverage packages already present in `package.json` before considering adding new packages. Never add a dependency for something trivially solvable with native code.

6. **Can it be one line?**
   - If a function or utility can be written cleanly as a single expression or standard one-liner, do not wrap it in complex abstractions or multi-file utilities.

7. **Only then: write the minimum new code that works.**
   - Implement the smallest safe, readable, and maintainable change.

---

## "Lazy, Not Negligent" & Tax Logic Freeze

### 🔒 FROZEN DOMAIN LOGIC
The following files constitute the verified 2026 Italian tax engine:
- `src/config/taxRules.ts`
- `src/lib/salaryCalculator.ts`
- `src/tests/salaryCalculator.test.ts`
- `TAX_AUDIT.md`
- `CALCULATION_EXAMPLES.md`

**Strict Invariants:**
1. **NO modification** of tax rates, brackets, thresholds, formulas, income bases, or calculation order without explicit user instruction.
2. **NO Ponytail optimization/refactoring** of the tax calculation engine without prior approval.
3. If a tax-model change is ever requested, the agent MUST output:  
   `"Tax-model change detected — explicit approval required."`  
   and follow the mandatory 10-step verification protocol.
4. The **240 unit tests** serve as the permanent regression baseline.

---

## Standard Development & Ponytail Scope

For all other engineering work (UI components, styling, accessibility, performance, and documentation):
- Follow the 7-step Ponytail Decision Ladder.
- Always verify changes via `npm test` and `npx tsc --noEmit` / `npm run build`.
