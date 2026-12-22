# Oxlint and Oxfmt Probe Plan

**Goal:** Decide with evidence which linter and which formatter MY-821 installs.

**Spec:** `ai/superpowers/specs/2026-12-22-monorepo-base-design.md`, "Linter and formatter". Linear:
MY-815.

The probe runs in a temporary folder outside the repository, so no probe code or dependency gets
here. This branch adds only this plan and the decision record.

## Setup

- `mistakes.ts`: the nine mistakes of the spec, one per function.
- `correct/`: a small sample in the style of `ai/rules/`: a Nest module, controller, service and
  input class; a Drizzle table and repository with a transaction; a React form with a hook.
- `react-mistakes.tsx`: one hooks mistake and one accessibility mistake.
- ESLint runs `strictTypeChecked` of typescript-eslint. Oxlint gets the same rules under its own
  names, so the two are compared rule by rule. A rule Oxlint does not know is listed.
- Both compile first with TypeScript 6.0 and the options of `tsconfig.base.json`.

## Steps

- [ ] **1. Nine mistakes.** Run both linters. Expected: a table "mistake, Oxlint, ESLint". Oxlint
      passes when it misses nothing that ESLint finds.
- [ ] **2. Correct code.** Run Oxlint on `correct/`. Expected: no report. A report is checked by
      hand: a real problem of the sample is fixed, a false one counts against Oxlint.
- [ ] **3. Nest imports.** Run `oxlint --fix` with `consistent-type-imports` on the Nest sample.
      Expected: injected classes and input classes stay value imports.
- [ ] **4. React.** Expected: each of the two planted mistakes is reported.
- [ ] **5. Oxfmt** on TypeScript, TSX, CSS, GraphQL, YAML and Markdown with frontmatter, and on the
      documents of this repository. Expected: the meaning of no file changes, a second run changes
      nothing.
- [ ] **6. Record** the result in `ai/decisions/`, with the outputs that support it; update the
      stack table in `AGENTS.md`. Delete the temporary folder.
