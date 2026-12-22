# Background Jobs Plan

**Goal:** work that must not hold an answer or be lost runs later, with retries and on a schedule.
Linear: MY-838.

## Choices

- `pg-boss` on the same PostgreSQL, in the process of the API. It keeps its tables in the schema
  `pgboss` and creates them itself.
- The database is down at start: the API starts anyway. The first try is awaited, so a working
  database gives a ready queue; after a failure pg-boss keeps trying in the background. Until then
  adding a job fails.
- A job has 3 attempts, with pauses that grow from a minute, and then stays `failed`.
- At shutdown pg-boss stops taking jobs and waits for the running ones, 30 seconds at most, before
  the pools close. A job that takes longer goes back to the queue and loses that attempt.

## Files

- `apps/api/src/common/jobs/`: module, service (`register`, `add`), types, constants, `index.ts`,
  `tests/`. A registration holds the name, the class of the data, the handler and an optional cron
  expression.
- `src/tests/utils/`: an app with test jobs; `resetDatabase` also drops `pgboss`.
- Docs: a decision record, `ai/rules/api.md`, `ai/map.md`, `AGENTS.md`, the API README.

## Order

Handlers, retries and shutdown; a job inside a transaction; schedules.

## Tests

Without a database: the start and the stop. On the test database: a job runs with checked data, a
failed one is retried and stays failed, a rollback leaves no job, two apps keep one schedule, a
running job finishes before the app closes.

## Check by hand

The built app and a throwaway script with jobs: success, failure, a stop while a job runs, a
database that appears later, and a schedule with two servers on 4138 and 4148.
