# PostgreSQL with Drizzle

Date: 2026-12-22 · Status: accepted

## Context

The first Swoosh used MongoDB with Mongoose. The new shop will have orders, stock per size and
color, and payments: linked data that must change together. The old models had no stock at all, so
they would be rewritten in any case.

## Decision

PostgreSQL, queried through Drizzle, with migrations by drizzle-kit. Queries live only in
repositories: a service calls a method such as `products.findPage()` and never sees SQL.

Rejected:

- MongoDB: transactions need a replica set, and links between records have to be guarded by our own
  code.
- TypeORM: closer to the style of Nest and shorter in simple queries. But its type says a relation
  is present even when it was not loaded, and its query builder takes strings that TypeScript does
  not check. The result of a Drizzle query has only what was selected.
- Prisma: a good tool, but the author already shows it in other work.

## Consequences

- Drizzle has no official Nest module, so the connection is our own code.
- The API looks close to SQL and takes time to get used to; repositories keep that in one place.
- A query without `await` does not run and gives no error, so the linter has to catch it.
- The version is the 1.0 release candidate `1.0.0-rc.6`, pinned exactly: it has the new relations
  API, so queries are not rewritten later, and its errors leave the parameters out. Stable 0.45 was
  rejected. A candidate can break, so an upgrade is a task of its own.
- The driver is `pg`, not postgres.js: pg-boss, the likely queue, depends on it.
