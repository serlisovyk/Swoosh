# Apollo Client in both front ends

Date: 2026-12-23 · Status: accepted, not built

## Context

The storefront and the admin panel read and change data through the GraphQL API. The driver of the
API does not decide the client: a request is a plain `POST`.

## Decision

- Both front ends use Apollo Client. The storefront also uses its package for Next,
  `@apollo/client-integration-nextjs`: `registerApolloClient` makes one client per request.
- A request is a `.graphql` file inside the feature that needs it. GraphQL Code Generator turns it
  into a typed document.
- The API writes its schema to one file, `apps/api/schema.graphql`. Both front ends generate from
  that file, so neither the generator nor CI needs a running API.

Rejected:

- `fetch` with a small function of our own: enough for reading in the storefront, but the cart needs
  a cache in the browser.
- TanStack Query: every mutation has to name what it makes stale, while Apollo updates a record by
  its `id`. The author also knows Apollo from another project.
- Requests shared in a package: the two apps ask for different fields of the same product.

## Consequences

- One way to send a request, and one setup of the generator.
- A list is still fetched again after a record is created or deleted.
- Apollo adds `__typename` to the answers, and the API refuses it in an input. The link
  `RemoveTypenameFromVariablesLink` takes it out.
- Never one client for the whole server: visitors would share its cache.
