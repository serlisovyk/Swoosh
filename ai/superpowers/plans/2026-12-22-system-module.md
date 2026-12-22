# System Module Plan

**Goal:** the first module of the API shows the pattern through all layers and tells whether the API
and its database work. Linear: MY-830.

## What a client gets

- `system { version isDatabaseAvailable }`. The version is `API_VERSION` of `src/shared/constants`.

## Files

- `apps/api/src/modules/system/`: module, resolver, service, repository, types, constants,
  `index.ts`, `tests/`.
- The repository runs `select 1`. The service gives it 2 seconds, less than the timeouts of the
  pool. A failure is one `warn` with a fixed text: an error of the driver holds the address.
- `AppController` with `GET /`, the query `shop` and their types and tests go away.
- Docs: the API README, `ai/map.md`, `ai/rules/api.md`.

## Tests

The service against a closed port and against a server that accepts and stays silent; the query
against the test database.

## Check by hand

The compiled app while the database works, is stopped and works again.
