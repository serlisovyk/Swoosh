# One server for the API and its database, behind nginx

Date: 2026-12-26 · Status: accepted

## Context

The API needs a home that is always on: it runs background jobs, so a platform that puts it to sleep
does not fit. The shop is a portfolio project with few visitors, a small budget, and the wish to
learn how a server is run.

## Decision

nginx, the API and PostgreSQL run on one rented server in Docker Compose, described in `deploy/`.
The storefront is not there.

Rejected:

- AWS ECS with RDS: several times the price for the same load, and more parts to look after.
- A managed database: it costs more than the server. It is worth it when the data becomes valuable
  or a second server appears.
- Caddy: it gets certificates by itself, but nginx is met far more often at work.

## Consequences

- When the server is down, the whole API is down, and an update of the API stops it for a few
  seconds.
- The database is as safe as its backups, which are ours to make
  ([their record](2027-01-01-database-copies.md)).
- certbot gets the certificate, and its renewal has to be scheduled. After a renewal nginx must read
  the certificate again. A failed renewal is told by the bot of the shop.
- There is exactly one proxy before the API, so `TRUST_PROXY` is 1. nginx overwrites
  `X-Forwarded-For`; a second proxy in front, such as the one of Cloudflare, would make all visitors
  share a few addresses in the rate limits until both are changed.
- Rate limits are counted in the memory of the API, so it stays one container.
