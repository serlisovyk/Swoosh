# The panel by the rules: plan

MY-1079, after two readings of `apps/admin` against `ai/rules/`. There is no spec: apart from two
visible mistakes of the CSS, nothing that a person sees or an API client gets changes.

## Order of work

Each step is one commit and keeps the tests as they are.

1. Fixes: the weight of a read notification, the line height of two small headings, a class that
   does not exist.
2. Imports through the indexes of `utils/` and `hooks/`, except where the index closes a circle.
3. `AppLink` for the inner links; it takes `state` and `replace` where they are used.
4. The answer of a list while it loads: one util in `shared/utils`, with its test first.
5. Guards in place of `??` inside a ternary.
6. Markup from variables and field lists into components.
7. Logic of the editors of products, articles, stock and reviews into hooks.
8. Names for inline shapes, `Pick` and `Omit`; limits from `@swoosh/shared`.
9. CSS: variables, nested `@media`, own modules, the shared focus ring.
10. Names and blank lines.
11. Order of constants and types, exports that nobody uses, `index.tsx` of pages and providers.
12. Tests that wait for a time wait for a state or use fake timers.

## Out of the task

Twins of code, CSS, GraphQL and test helpers: MY-1086 and MY-1087.

## Check

Formatting, types, tests, linters and the build of the panel. The browser tests and the pages by
hand are run by the session that leads the task.
