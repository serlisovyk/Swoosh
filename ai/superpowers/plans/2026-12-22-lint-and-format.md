# Linter, Formatter and Commit Hook Plan

**Goal:** mistakes and differences in style are stopped before a commit, the same way in every app
and package. Linear: MY-821. Decision: `ai/decisions/2026-12-22-oxlint-and-oxfmt.md`.

## Files

- `oxlint.config.ts`: type-aware rules for everything; React, accessibility and Next rules for the
  front ends, Jest rules for the tests.
- `oxfmt.config.ts`: the style of the old shop, prose at 100, and the order of the imports as in
  Atrium: one block, sorted by the formatter; in the API the files of a module go by role.
- `.stylelintrc.json`: the standard rules and those of `ai/rules/css.md` that it can check.
- `tsconfig.json` in the root: the two configurations above need a project for their types.
- `.husky/pre-commit` and `.lintstagedrc.json`: only staged files are checked, fixed and formatted.
  Husky and lint-staged, as in Atrium.
- `package.json`: `lint`, `format`, `format:check`.

## Order

1. Tools and configuration.
2. One commit that only formats.
3. Docs.

**Check:** planted mistakes of the probe are reported; a commit with an error in TypeScript and one
with an error in CSS are refused; `lint` and `format:check` pass on the repository.
