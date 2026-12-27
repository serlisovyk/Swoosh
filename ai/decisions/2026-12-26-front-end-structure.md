# Both front ends are built from features

Date: 2026-12-26 · Status: accepted

## Context

The storefront and the admin panel grow to a dozen features each. One structure for both is easier
to read. The record of 2026-12-23, which this one replaces, did not let features import each other.
The card of a product is used by the catalog, the home page and favorites, and it is still a part of
the products.

## Decision

- `src/app`: routes, providers and layouts. `src/features`: one folder per feature. `src/shared`:
  what belongs to no feature. The admin panel also has `src/pages`; in Next the `app` folder does
  that job.
- A feature keeps its parts together: `graphql/` for the requests, `api/` for the functions and
  hooks around them, `components/` for the components, and an `index.ts` for what is used outside.
- Imports go one way: `app`, `pages`, `features`, `shared`. A feature may use another one through
  its root `index.ts`.
- The client lives in `shared/apollo`, the current user in `shared/session`. The codes of API errors
  and their texts are in `@swoosh/shared`: the admin panel will show the same ones (MY-969).

Rejected:

- A separate `data-access` folder with all requests: it repeats the list of features, and one change
  touches two places.
- What several features use lies in `shared`, whatever it is: products, cart and orders would end up
  there and features would be empty.
- Feature-Sliced Design with `entities` and `widgets`: more layers than a shop of this size needs.

## Consequences

- Components call `api/` and know nothing about GraphQL.
- What a second feature needs is exported from the `index.ts` of the first and stays where it is.
- `packages/` stays with `ui` and `shared`. A function that both apps need, such as the format of a
  price, goes to `@swoosh/shared`.
