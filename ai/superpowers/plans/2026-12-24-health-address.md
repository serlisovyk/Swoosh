# Health Address Plan

**Goal:** hosting checks the server with a plain `GET`, and the root greets. Linear: MY-932.

## Behavior

`GET /health` answers 200 with an empty body while the database answers, and 503 with only the
status and its name when it does not. `GET /` answers 200 with a welcome message and the version,
without asking the database. Anyone may call both: no sign-in, no captcha, no general limit.

## Files

In `apps/api/src/modules/platform/system`:

- `system.controller.ts`, new: `GET /` and `GET /health`, marked `@Public()` and `@SkipThrottle()`
  like the webhook of Stripe.
- `system.service.ts`: `getGreeting`; `checkHealth` asks `getSystemInfo`, which has the check with
  its time limit, and throws `ServiceUnavailableException`.
- `system.module.ts`: the controller. `system.types.ts`: the greeting.

Outside: `ai/map.md`, the row of `system`; `apps/api/README.md`.

## Tests

- Unit, `system.service.spec.ts`: a stopped database is refused with 503.
- Integration, `system.integration.spec.ts`: the greeting without a check of the database, 200 of
  the health with an empty body, more calls than the general limit, 503 when the repository says the
  database does not answer.

## Check by hand

The built API on port 4132: 200 with the database, 503 within a couple of seconds without it, `/`,
and `/graphql`, its sandbox and an unknown address as before.
