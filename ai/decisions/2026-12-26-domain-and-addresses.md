# The shop lives on subdomains of serlisovyk.dev

Date: 2026-12-26 · Status: accepted; the storefront (MY-950), the API (MY-949) and the admin panel
are not at their addresses yet

## Context

The storefront, the admin panel and the API are hosted apart, but the browser sends the session
cookie only between subdomains of one domain
([a session in the database](2026-12-23-sessions-in-database.md)). Letters and files need an address
of their own too.

## Decision

The domain is `serlisovyk.dev`, bought in Cloudflare, which also keeps its DNS. The domain itself is
the personal site of the author; the shop has these subdomains:

| Address                       | What is there                         |
| ----------------------------- | ------------------------------------- |
| `swoosh.serlisovyk.dev`       | The storefront; the sender of letters |
| `admin.swoosh.serlisovyk.dev` | The admin panel                       |
| `api.swoosh.serlisovyk.dev`   | The API                               |
| `swoosh-files.serlisovyk.dev` | The public bucket of Cloudflare R2    |

Rejected:

- The free addresses of `vercel.app`: the cookie of a sign-in would not reach the API.
- Letters from `serlisovyk.dev` itself: complaints about the shop would harm every other letter of
  the domain.
- `files.swoosh.serlisovyk.dev`: files go through the proxy of Cloudflare, whose free certificate
  covers one level below the domain.

## Consequences

- The DNS stays in Cloudflare: R2 gives a bucket an address only on a domain that is there.
- The record of the API is "DNS only", without the proxy of Cloudflare: the limits count on nginx
  being the only one ([one server](2026-12-26-one-server.md)).
- `.dev` opens over HTTPS only, so an address without a certificate does not open at all.
- The sender has no mailbox: the answer of a customer to a letter reaches nobody.
