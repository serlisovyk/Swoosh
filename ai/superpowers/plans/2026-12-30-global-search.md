# Search across the sections of the panel: plan (MY-1006)

Spec: `ai/superpowers/specs/2026-12-30-global-search-design.md`. A new module
`apps/api/src/modules/search`; the sections only export what it calls. No migration, nothing in the
front ends.

## 1. The whole number of an order

`refactor: read the whole number of an order in one place`

- `orders.utils.ts`: `toOrderNumber(search)` gives the number of a text of digits that fits the
  column, or nothing. The search of the staff uses it. Test first in `orders.utils.spec.ts`.

## 2. The search of the staff

`feat: search the sections of the panel with one query`

- Test first, `tests/integration/search/search-staff.integration.spec.ts`: a number, a name and the
  name of a product; `total` above five; spam left out; `products: null` for a manager, who is not
  searched for them; refusals of a guest and a buyer; texts of one character, spaces and 101; 60
  calls a minute.
- `search.input.ts`: `SearchArgs` with `text`, `@TextField()` and `@MinLength()`.
- `search.models.ts`, `search.constants.ts`, `search.service.ts`, `search.resolver.ts`,
  `search.module.ts`; `app.module.ts` imports the module.
- The sections export their service and page type from `index.ts`.

## 3. The search of a guest

`feat: let a guest search orders and products`

- Test first, `search-guest.integration.spec.ts`: an order by its number; nothing by a name, an
  email, `00` or a number too large, without a query of the orders; no personal data in an answer
  with every field; the refused texts without a query; 30 calls a minute, counted apart.
- A text that is no number, or `0`, gives the empty group: the list would read `0` as no filter and
  give every order.

`schema.graphql` is written with each of the two.

## 4. Docs

The line of the module in `ai/map.md`. A correction in the spec: a text of spaces only is
`REQUIRED`.

## Checks

`pnpm verify`, `pnpm test:integration`; both queries by hand on a running API; the time of
`adminSearch` with 100 000 orders.
