# Oxlint and Oxfmt instead of ESLint and Prettier

Date: 2026-12-22 · Status: accepted

## Context

A fast linter is only worth it if it catches what typescript-eslint catches. Both were run with the
same rules (`strictTypeChecked`, React hooks, accessibility) on nine planted mistakes, on a correct
sample of Nest, Drizzle and React code, and on a larger existing codebase of the same stack.
Versions: Oxlint 1.98.0 with oxlint-tsgolint 7.1.2000, Oxfmt 0.83.0, ESLint 10.17.0 with
typescript-eslint 8.77.0, Prettier 3.10.3, TypeScript 6.0.3.

| Planted mistake                         | Rule                            | Oxlint | ESLint |
| --------------------------------------- | ------------------------------- | ------ | ------ |
| Drizzle query without `await`           | `no-floating-promises`          | found  | found  |
| Array in a template string              | `restrict-template-expressions` | found  | found  |
| Useless `as`                            | `no-unnecessary-type-assertion` | found  | found  |
| `throw` of a string                     | `only-throw-error`              | found  | found  |
| Repository method without `await`       | `no-floating-promises`          | found  | found  |
| Async callback where nothing is awaited | `no-misused-promises`           | found  | found  |
| `any` from `JSON.parse`                 | `no-unsafe-*`                   | found  | found  |
| Condition that is always true           | `no-unnecessary-condition`      | found  | found  |
| Missing `case`                          | `switch-exhaustiveness-check`   | found  | found  |

- React hooks and accessibility mistakes: found by both.
- The larger codebase: the type-aware rules reported the same lines in both. Oxlint alone gave one
  false report, on `<input type="checkbox" role="switch">`. It took about 5 seconds, ESLint
  about 90.
- Oxfmt: a second run changed nothing. Against Prettier it differed only in the line breaks of some
  unions, one CSS value and the key order of `package.json`.

## Decision

Oxlint with type-aware rules, and Oxfmt. Stylelint stays for CSS. Rejected: ESLint and Prettier,
which find the same and take longer; they remain the way back.

## Consequences

- `consistent-type-imports` is **off** in `apps/api`. Oxlint does not see that Nest needs the class
  at run time: the rule reported correct code, and its automatic fix broke the injection. The
  compiler still rejects a type imported as a value (`verbatimModuleSyntax`).
- `no-floating-promises` needs `checkThenables: true`; without it a forgotten Drizzle query is
  missed.
- `no-unsafe-class-instance-assignment` is off: Nest describes its options as classes and takes
  plain objects. `react/hooks` and `react/exhaustive-effect-dependencies` are off: they repeat
  `rules-of-hooks` and `exhaustive-deps`.
- `consistent-return` is off: a guard leaves with a bare `return` in a function that may give
  nothing, and the compiler checks the type.
- `typescript/no-deprecated` is off in one folder of the panel, `utils/insert-text` of the blog:
  only `document.execCommand('insertText')`, deprecated as it is, keeps Ctrl+Z after an insertion.
- `jsx-a11y/no-noninteractive-tabindex` is off for the preview of an article: a box that scrolls has
  to take focus to be scrolled from the keyboard.
- Every checked file must belong to a `tsconfig.json`. Outside one, Oxlint silently uses other
  compiler options and gives false reports.
- There is no `no-restricted-syntax`, so the house rules (no comments, no returned ternary, no
  inline intersection) are a small plugin of our own, `oxlint.plugin.ts`. Such plugins are in alpha:
  an update of Oxlint can break it, and then the rules go back to review.
- Oxfmt is in beta: its version is pinned exactly.
