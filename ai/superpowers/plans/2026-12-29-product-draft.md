# Plan: a product by id and drafts (MY-1001)

Spec: [design](../specs/2026-12-29-product-draft-design.md). All code is in
`apps/api/src/modules/catalog/products`.

## Steps, one commit each, test first

1. `adminProduct(id)`: `ProductsService.findById`, a public query in the resolver with `IdArg`.
2. Drafts. Column `published_at`, check `products_published_at_check`, index
   `products_published_at_index`; the migration fills the date from `created_at` before the check.
   `create` inserts `DRAFT_STATE`; `update` with `isWithdrawn: false` dates the first sale under the
   lock it already holds; `findBySlug` leaves drafts out; `Product.publishedAt`. The demo data
   publishes right after it creates; only a run stopped between these two calls leaves a draft,
   which is not worth more code. The helper `createProduct` of the integration tests publishes by
   SQL, and raw inserts of products on sale give a date.
3. "Newest" and "Oldest" of the catalog by `published_at`.
4. `isDraft` in `AdminProductsInput`.
5. Docs: the spec of products, descriptions, `apps/api/README.md` if it became wrong.

Two files over the limit of lines are split first: the saving of colors into `ProductColorsService`,
the input of the list into `products-list.input.ts`.

## Tests

A new `products-by-id.integration.spec.ts` for `adminProduct`; `products-drafts.integration.spec.ts`
for the states, publication (twice at once too), the check;
`products-drafts-hidden.integration.spec.ts` for every reader: catalog, search, filters,
`productsByIds`, favorites, cart, order, reviews. The order and the filter go to the specs of the
catalog and of the list.

## Check

The checks of `AGENTS.md` with integration and browser tests; the migration on a database seeded on
`main`; requests by hand to a running API; the address of a draft on a running storefront.
