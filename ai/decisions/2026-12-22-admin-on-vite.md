# The admin panel is a separate Vite app

Date: 2026-12-22 · Status: accepted, not built (MY-820)

## Context

The shop needs an admin panel. It sits behind a login, consists of tables and forms and is not meant
for search engines. The storefront is a Next app.

## Decision

The admin panel is its own app on React and Vite, `apps/admin`.

Rejected:

- A section `/admin` inside the storefront: quicker to start and one login for both, but the shop
  and the admin panel are tied together and share a deployment.
- A second Next app: one framework to know, but server rendering gives an admin panel almost
  nothing.

## Consequences

- Admin code never reaches a shopper's browser, and the two are deployed separately.
- Two front-end builds are maintained. Shared components live in `ui` and must work in both, so they
  do not import anything from Next.
