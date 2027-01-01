# Closed pages are guarded in the app, not in a proxy

Date: 2026-12-23 · Status: accepted

## Context

The account and the admin panel are closed to guests. The session is a random token that only the
API can check, and its cookie belongs to the host of the API.

## Decision

The API protects the data; a front end only shows the right screen. It asks for `me`:

- Storefront: a guard in the layout of the account pages sends a guest to the login page.
- Admin panel: the `loader` of the root route does it for all pages inside.

Rejected:

- `proxy.ts` of Next that reads the cookie: it works with a signed token, not with ours, and in
  production Next does not receive the cookie. The admin panel on Vite has no proxy at all.
- The cookie for the whole domain, so that Next sees it: Next still could not check the token
  without a request to the API.

## Consequences

- A guest sees a skeleton for a moment before the login page.
- The header needs `me` as well; Apollo sends the request once.
- The page where an invited person of the staff sets a password is outside that route and asks
  nothing about who is here.
- One session serves both front ends, so a buyer may open the admin panel. They see "no access", not
  the login page.
- The cart and favorites stay open to guests.
- A visitor may also look around the panel without an account:
  [the guest view](2026-12-28-guest-view.md).
