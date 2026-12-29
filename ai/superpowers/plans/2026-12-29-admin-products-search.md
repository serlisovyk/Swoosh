# Search and filters of products for the admin panel: plan (MY-999)

Spec: `ai/superpowers/specs/2026-12-29-admin-products-search-design.md`. Everything is in
`apps/api/src/modules/catalog/products`; the panel and the storefront do not change.

## 1. Share the search of the catalog

`refactor: share the search by the name of a product`

- `products-search.utils.ts`: `toNameSimilarity(search): SQL` moves from `catalog/catalog.utils.ts`;
  `isNamedLike(search): SQL` is the condition with `SEARCH_SIMILARITY`, which moves to
  `products.constants.ts`.
- `catalog.repository.ts` uses both. Its tests pass unchanged.

## 2. Filters

`feat: search and filter products for the staff`

- Test first, `tests/integration/catalog/products/products-list-filters.integration.spec.ts`: each
  filter alone; all at once; `MEN` does not find `UNISEX`; the edges 0, 1, 10 and 11 pairs, summed
  over two colors; withdrawn products in `LOW`; `total` under a filter; a typo in `search`; spaces
  only; every `null`; an unknown category; the errors of the spec.
- `products.enums.ts`: `STOCK_LEVEL` (`IN_STOCK`, `LOW`, `SOLD_OUT`), registered as `StockLevel`.
- `products.constants.ts`: `LOW_STOCK_MAX = 10`.
- `products.input.ts`: the fields of `AdminProductsInput`.
- `products-list.utils.ts`: `toTotalStock(): SQL<number>`, a subquery over colors and sizes, 0
  without them; `toListFilter(input): SQL | undefined`, made like the one of orders.
- `products.repository.ts`: `findPage(input, window)` uses the filter for the page and the count.

## 3. Order

`feat: sort products for the staff`

- Test first, `products-list-sort.integration.spec.ts`: each value of `sort`; names in different
  case; equal names, prices and stocks over two pages without a repeat or a loss; likeness with a
  search and a chosen `sort` over it.
- `products.enums.ts`: `ADMIN_PRODUCT_SORT`, registered as `AdminProductSort`.
- `products-list.utils.ts`: `toListOrder({ sort, search }): SQL[]`.

## 4. Open the reading

`feat: open the list of products to a guest`

- Test first, in `products-list.integration.spec.ts`: a guest, a buyer and a manager read the list.
  The tests of refused changes for each of them exist or are added in the files of the changes.
- `products.resolver.ts`: `@Public()` in place of `@Roles`; new descriptions. `schema.graphql` is
  generated again.

## 5. Docs

`docs: describe the list of products for the staff`

- `2026-12-23-products-design.md`: who may call `adminProducts`, and a link to the new spec.
- `ai/decisions/2026-12-28-guest-view.md`: a line that a section without personal data opens its own
  query.
- `apps/api/README.md`: the link among the specs of the catalog.

## Check

- `pnpm verify`, `pnpm test:integration`.
- By hand on a database of my own: each filter and sort, the errors, a guest, a manager.
- 10 000 products with 10 sizes each: the time of the page sorted by stock and of `LOW`, by
  `explain analyze`. An index or a stored sum is proposed only if it is slow.

## Watch for

- `products.constants.ts` is imported by `products.tables.ts`: nothing that needs the tables goes
  there.
- The sum of integers is a `bigint`, which `pg` gives as text: compare it in SQL, or cast it.
- Two filters that join sizes must not multiply rows: the sum is a subquery, not a join.
