# Captcha and Rate Limits Plan

**Goal:** an address cannot call an operation without end, and an operation marked with `@Captcha()`
asks Cloudflare Turnstile. Linear: MY-837. What a client gets:
[the errors design](../specs/2026-12-22-graphql-errors-design.md).

## Choices

- **The token travels in the header `cf-turnstile-token`**, as in FlavorFit-Backend and the old
  shop. One decorator marks an operation and nothing else changes: an argument would repeat in the
  signature and the schema of every marked operation.
- **Cloudflare unreachable: refuse.** The failed request to it is an error like any other: the
  operation does not run, the client gets `INTERNAL`, the log keeps the reason.
- **The captcha is a guard without a module or a service:** one `fetch`, one caller.
- **The general limit is the one of the library**, as in Atrium and FlavorFit-Backend: 60 calls a
  minute of one operation from one address, counted for each alias. A stricter one is `@Throttle()`
  on the operation. A total over all operations would need a second named counter.
- **`TRUST_PROXY` is the number of proxies before the API**, as in Atrium; without it, 0.

## Files

- `apps/api/src/common/throttler/`: module, guard, exception, constants, `index.ts`, `tests/`.
- `apps/api/src/common/captcha/`: decorator, guard, exception, utils, constants, `index.ts`,
  `tests/`.
- `common/errors`: the extensions of the two exceptions. `common/config`: `TRUST_PROXY`,
  `TURNSTILE_SECRET_KEY`. `shared/setup`: `trust proxy`.
- `packages/shared`: the code `CAPTCHA_FAILED`, the field `retryAfter`.
- `src/tests/probe`: a marked operation and one with its own limit.
- Docs: the API README, `.env.example`, `ai/rules/api.md`, `ai/map.md`, `AGENTS.md`.

## Order

1. The limits. 2. The address behind a proxy. 3. The captcha. 4. Docs.

## Tests

The probe API, with a new app for each test of a limit and the clock replaced for the pause. Of the
network only the address of Cloudflare is replaced.

## Check by hand

The built app on port 4137 with and without `TRUST_PROXY`; the captcha against the public test keys
of Cloudflare.
