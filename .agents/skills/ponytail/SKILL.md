---
name: ponytail
description: >-
  Enforces the Ponytail minimal-change / YAGNI development approach created by Dietrich Gebert.
  Use when designing, implementing, refactoring, or auditing code to minimize bloat and over-engineering.
---

# Ponytail — The Minimal-Change AI Agent Skill
Source: https://github.com/DietrichGebert/ponytail
Author: Dietrich Gebert

## Philosophy
"The best code is the code you never wrote."

Ponytail guides coding agents to adopt the discipline of a senior engineer who solves problems with minimal complexity, avoiding premature abstractions, redundant wrappers, and unnecessary dependencies.

## The Decision Ladder

Before writing any new code, proceed sequentially through these steps:

1. **Does this need to exist? (YAGNI)**
   - Challenge requirements that add complexity without concrete immediate value.
   - Do not write speculative or future-proofing code.

2. **Is it already in this codebase?**
   - Check existing modules, utilities, components, and constants.
   - Re-use established patterns.

3. **Does the standard library / language do it?**
   - Prefer language built-ins (`Math.*`, `Array.prototype.*`, `Intl.*`, template literals).

4. **Does a native platform feature cover it?**
   - Use standard browser HTML5 elements, CSS variables, native event handlers.

5. **Does an already-installed dependency solve it?**
   - Utilize libraries already in `package.json` before adding new packages.

6. **Can it be one line?**
   - Favor concise, direct expressions over multi-layered abstractions.

7. **Only then: write the minimum new code that works.**
   - Write clear, focused, testable code with minimal surface area.

## Guardrails ("Lazy, Not Negligent")
- **Tax & Domain Logic:** In this project, verified 2026 Italian tax rules, thresholds, and calculations are strictly protected. Do not simplify or approximate tax logic to reduce code size.
- **Validation & Security:** Always maintain rigorous input validation and error handling.
- **Accessibility:** Maintain ARIA tags, labels, and keyboard navigability.
- **Tests:** Always maintain full test coverage for business logic and edge cases.
