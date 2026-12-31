# The admin panel is hosted on Vercel

Date: 2026-12-31 · Status: accepted

## Context

The build of the panel is a folder of static files. It needs an address on the domain of the shop
([the addresses](2026-12-26-domain-and-addresses.md)), HTTPS and a way to be updated.

## Decision

The panel is a second project on Vercel, next to the storefront. Vercel builds and publishes it
after a push of `main`.

Rejected:

- nginx on the server of the API: no second service to look at, but the build would have to be
  copied there, with a certificate of its own, and an outage of the server would take the panel
  along.

## Consequences

- The panel and the API are updated apart, as the storefront and the API are. A change of the schema
  that breaks the published panel goes out in two steps.
- The variables are written into the build and are kept in the settings of the project on Vercel,
  not in the repository.
