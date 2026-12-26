# Reviews on the page of a product (MY-914)

Spec: [product reviews](../specs/2026-12-26-product-reviews-design.md).

## Files

- `features/reviews`: `graphql/`, `api/` (the first page on the server), `queries/` (other pages and
  orders in the browser), `components/`, `constants/`, `types/`, `utils/`.
- `features/product`: the tab "Reviews"; the request of the product also asks its `rating`, which
  the tab hands to the reviews.
- `packages/ui`: `Pagination` can also change the page in place.
- `features/products`: `pickPhotoUrl` is exported, the photos of reviews use it.
- `features/catalog`: the sort "Top rated".

## Order

1. The request and the server read, with tests of what is asked and how long it is kept.
2. The tab: rating, breakdown, the first page.
3. `Pagination` with buttons.
4. Pages and order in the browser.
5. Photos in a `Dialog`.
6. "Top rated" in the catalog, then docs.

## How long the first page is kept

Links to photos live 1 hour and are signed at each answer, so the cached page must never outlive
them: `cacheLife({ stale: 300, revalidate: 60, expire: 300 })`. A stale copy is served only until
`expire`, so links on the server are at most 5 minutes old, plus 5 minutes in the router of the
browser. 300 seconds is the shortest `expire` that Next still prerenders. The preset `minutes` keeps
a copy for an hour, which is too long. The product page then takes these times too.

In the browser the query is `cache-and-network`: a page seen before is shown at once and its links
are renewed.

## Pagination

The page is not in the address, so `Pagination` takes either `getHref`, and draws links as before,
or `onPageChange`, and draws buttons that look the same.

## Check

Tests of each state, `pnpm verify`, then the built storefront with `curl` on a product with more
than 5 reviews and one without.
