# Password Reset Plan

**Goal:** a customer who forgot the password sets a new one by a link in a letter. Linear: MY-841.
Behavior: `ai/superpowers/specs/2026-12-23-password-reset-design.md`.

## Files

- `apps/api/src/modules/auth/`: the table `one_time_tokens` (user, purpose, hash, expiry; one row
  per user and purpose), its queries, `password-reset.service.ts`, two mutations, their input.
- `modules/users`: `setPassword` and a search of an id by email.
- `common/email`: the letter `password-reset` and `sendPasswordReset`.
- A migration.

## How

- A request adds a job with the email. The job stores the new token and queues the letter in one
  transaction: a failure keeps the previous link, and the job is tried again.
- A reset is one transaction: delete the live token and take its user, set the password, delete the
  sessions. The deletion lets only one of two requests find the token.
- The token is made and hashed as the one of a session.
- A job removes expired tokens once a day.

## Tests

On the test database, through GraphQL: the path through the letter, each bad token, a refused
password, two requests at once, a rollback, the limits, the job.

## Check by hand

The built app on its own database: the whole path with the letter opened from its file.
