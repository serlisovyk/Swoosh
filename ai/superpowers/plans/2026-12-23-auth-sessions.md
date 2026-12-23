# Accounts and Sessions Plan

**Goal:** registration, login, logout and the current user, with access closed by default. Linear:
MY-839. Behavior: `ai/superpowers/specs/2026-12-23-auth-design.md`.

A session is a row in the database and one cookie: it can be ended at once, and two tabs have
nothing to rotate under each other.

## Files

- `apps/api/src/modules/auth/`: the table of sessions, repository, service, resolver, guard, input,
  cookie utils.
- `apps/api/src/common/access/`: `@Public()`, `@CurrentUser()`. Outside `auth`, so that a module
  `auth` depends on can mark its operations without a circle.
- `modules/users`: `@Roles()`, a search by id and one by email and password, `User` as a GraphQL
  type, `NewUserInput` as a GraphQL input.
- The role `MANAGER` next to `USER` and `ADMIN`.
- Migrations: the table `sessions`, the new value of the role.

## How

- The cookie holds 32 random bytes, the table their SHA-256, the user and the expiry. The guard
  finds the live session, then its user, on every closed request.
- The guard is global, registered after the limit of calls.
- A login without an account hashes the password anyway: the same argon2 work as a check.
- A job removes expired sessions once a day.
- The cookie header is written and read by hand: two short functions, no library.
- CORS with credentials and the CSRF protection of Apollo are already there: nothing is added.

## Tests

On the test database, through GraphQL: the flow, each error, logout, expiry, a role changed between
two requests, an operation without a mark, the job.

## Check by hand

The built app on its own database: the flow with a cookie jar, the errors, the times of both refused
logins, a request with a foreign origin.
