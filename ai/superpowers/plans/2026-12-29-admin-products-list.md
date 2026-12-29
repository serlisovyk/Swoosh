# Plan: the list of products in the panel (MY-1000)

Spec: [design](../specs/2026-12-29-admin-products-list-design.md). The API does not change.

## Order, test first in each step

1. `ui`: `Table` takes `renderDetails(row)` and draws what it gives in a row under that one; story,
   tests, axe. Icon `package` for the menu.
2. Panel, moves without new behavior:
   - `PairPhoto` of orders → `shared/components/thumbnail`, `PriceCell` → `shared/list`.
   - The closed page of categories → `shared/components/admin-only-page`, its viewers → a constant
     of the menu.
   - `SearchField` takes `maxLength`.
3. `features/products`: the list. `graphql/`, `queries/`, `hooks/` (address, page, open rows),
   `utils/` (address, columns), `components/` (list, toolbar, cells); `ROUTES.PRODUCTS`, the route,
   the menu, `pages/products-page`. Export `useCategoriesQuery` from `features/categories`.
4. `features/products`: the stock. `hooks/` (draft, save), `utils/` (changes, refusal),
   `components/stock-editor/`.
5. Browser test `apps/web/e2e/panel-products.e2e.spec.ts`: find, add, see, take too many, read why;
   the pairs it adds are taken off again.
6. Docs: `ai/map.md` if needed, `apps/admin/README.md`, `apps/web/README.md`.

## Check

`pnpm verify`, `pnpm test:e2e`, and a walk in the browser on own ports and database: 360 to desktop,
administrator, manager, guest.
