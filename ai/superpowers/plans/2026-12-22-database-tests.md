# Database Tests Plan

**Goal:** tests of the API run against a real PostgreSQL, apart from the development database.
Linear: MY-829.

- A second service in `docker-compose.yml`, `postgres-test` on port 5434, in memory. Not
  Testcontainers: no new library, and CI starts the same file.
- A separate command, `pnpm test:integration`, runs `*.integration.spec.ts` one file at a time.
  `pnpm verify` stays without Docker; CI runs both.
- `jest.setup.ts` holds the address of the test database, so no test can reach the one of
  development. A test of a database that is down gives its own address.
- `src/tests/utils`: `resetDatabase` empties the database and applies the migrations;
  `createTestApp` and `sendQuery` start the app and ask it.

## Check by hand

Two runs in a row; a run without the database; the development database is the same after them; CI.
