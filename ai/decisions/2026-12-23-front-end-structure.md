# Both front ends are built from features

Date: 2026-12-23 · Status: accepted, not built

## Context

The storefront and the admin panel grow to a dozen features each. One structure for both is easier
to read.

## Decision

- `src/app`: routes, providers and layouts. `src/features`: one folder per feature. `src/shared`:
  what several features need. The admin panel also has `src/pages`; in Next the `app` folder does
  that job.
- A feature keeps its parts together: `graphql/` for the requests, `api/` for the functions and
  hooks around them, `ui/` for the components, and an `index.ts` for what is used outside.
- Imports go one way: `app`, `pages`, `features`, `shared`. Features do not import each other; a
  page puts them together.
- The client and the reading of API errors live in `shared/apollo`, the current user in
  `shared/session`.

Rejected:

- A separate `data-access` folder with all requests: it repeats the list of features, and one change
  touches two places.
- Feature-Sliced Design with `entities` and `widgets`: more layers than a shop of this size needs.

## Consequences

- Components call `api/` and know nothing about GraphQL.
- A request moves to `shared` when a second feature needs it, not before.
- `packages/` stays with `ui` and `shared`. A function that both apps need, such as the format of a
  price, goes to `@swoosh/shared`.
