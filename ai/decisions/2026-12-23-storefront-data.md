# The storefront reads on the server and writes from the browser

Date: 2026-12-23 · Status: accepted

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

- `use cache` needs `cacheComponents` in the config of Next; a call of Apollo works inside it. The
  cache of `fetch`, which the guide of Apollo uses, is not: it keeps an answer of GraphQL with
  errors, which comes with status 200.
- The request of the server is sent with `cache: 'no-store'`. Without it a build keeps the answers
  in `.next/cache/fetch-cache`, and the next build starts with the old data.
- A thrown error leaves `use cache` without its code or message.
- A thrown error is also a value of that cache, and Next writes it into the prerendered page.
  `queryForCache` of `@/shared/apollo/server` gives a failed read a lifetime of zero, which keeps it
  out: of several calls of `cacheLife` the shortest time counts.
- While the API is down, a page older than its lifetime shows a message, not the old data.
- The titles of the pages are the exception: `getPageTexts` of `@/shared/page-titles` catches the
  failure inside the cache and uses the texts of the code for about a minute. A lifetime of zero
  would move the title and the description of the page from `<head>` to the end of the body.
- Next does not learn that a product was changed in the admin panel. The cache lives for a short
  time; if that is not enough, the API calls an address of Next that clears it.
- A cached page may show old stock. The API checks the stock when an order is placed.
- Pages read by Next come from one address, so the server of the storefront sends
  `WEB_SERVER_SECRET`, and the general limit of the API does not count it. A limit of one operation
  still does: such a read, as `orderByRequest` of a placed order, is made by the browser, or all
  buyers would share it.
- After `notFound()` in a streamed page the status stays 200.
