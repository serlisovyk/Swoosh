# A session in the database, not tokens

Date: 2026-12-23 · Status: accepted

## Context

Buyers and administrators sign in from two front ends. A logout and a change of role have to work at
once.

## Decision

A sign-in makes a row in `sessions` and one `HttpOnly` cookie with a random token. The table keeps
the hash of the token, the user and the expiry. A session lives 30 days and is not renewed.

Rejected:

- A short access token and a refresh token, as in the old project: a logout waits for the access
  token to expire, and two tabs that refresh at once need rules to not log each other out.
- A renewal at every use: it writes to the database on each request, and nobody has asked for a
  session longer than 30 days.

## Consequences

- Every closed request reads the database twice by a key: the session, then its user. So a change of
  role works at once.
- An operation names the roles it is for. There is no table of permissions.
- Deleting rows ends sessions at once.
- A user signs in again after 30 days, also an active one.
- The storefront, the admin panel and the API must be on subdomains of one domain: on unrelated
  addresses, such as two of `vercel.app`, the browser does not send the cookie.
- One cookie serves both front ends: a sign-in or a logout in one is the same in the other.
