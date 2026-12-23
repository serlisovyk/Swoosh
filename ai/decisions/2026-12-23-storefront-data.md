# The storefront reads on the server and writes from the browser

Date: 2026-12-23 · Status: accepted, not built

## Context

The catalog has to be in the HTML, for search engines and for speed. The API counts requests by
address and keeps the session in a cookie of its own host.

## Decision

- Public data, such as the catalog, a product and the blog, is read in server components. Each
  request has a small function, such as `getProduct(slug)`, which caches its answer with
  `use cache`.
- Personal data, such as the cart, favorites and the profile, is read in the browser with
  `useQuery`.
- Every mutation goes from the browser straight to the API with `useMutation`.
- The same data is not read in both places: the server part does not change with the cache of the
  browser.

Rejected:

- Mutations in server actions: the API would see the address of Next, so all buyers would share one
  limit, such as 5 messages of the contact form in 5 minutes. The session cookie would reach Next
  and not the browser.
- All data in the browser: the HTML would come without products.

## Consequences

- `use cache` needs `cacheComponents` in the config of Next. How it works together with Apollo is
  checked on the first page.
- Next does not learn that a product was changed in the admin panel. The cache lives for a short
  time; if that is not enough, the API calls an address of Next that clears it.
- A cached page may show old stock. The API checks the stock when an order is placed.
- Pages read by Next still come from one address, with 60 calls of an operation a minute. MY-832
  decides how the limit treats the server of the storefront.
