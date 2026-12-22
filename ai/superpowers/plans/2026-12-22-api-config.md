# API Folders and Configuration Plan

**Goal:** the API has its folders, does not start with a wrong environment, and answers in a browser
only to the storefront and the admin panel. Linear: MY-824. The layout follows Atrium; its rules are
already in `ai/rules/api.md`.

## Libraries

- `class-validator`, `class-transformer`: in the stack.
- `@nestjs/config`: new, approved by the author. It runs our check at start and gives typed values
  through injection; Node itself loads `.env`. Atrium does the same.
- `helmet`: new, approved by the author. It sets the security headers.

## Variables

All are required, there are no defaults in the code. `.env.example` describes them in words, as in
Atrium; the README holds the values for development.

| Variable    | Allowed                             | Example                 |
| ----------- | ----------------------------------- | ----------------------- |
| `NODE_ENV`  | `development`, `test`, `production` | `development`           |
| `PORT`      | whole number, 1 to 65535            | `4100`                  |
| `WEB_URL`   | http or https address               | `http://localhost:3100` |
| `ADMIN_URL` | http or https address               | `http://localhost:5200` |

An address is reduced to its origin, so a slash at the end does not break CORS. The error at start
lists every wrong variable with its rule and never a value.

## Files in `apps/api`

- `src/common/config/`: `config.schema.ts` (the class with the checks), `env.utils.ts` (a port, an
  origin), `config.utils.ts` (`validateEnv`, `getConfigService`, `getEnv`), `config.module.ts`,
  constants, types, `index.ts`.
- `src/shared/setup/`: `setupApp(app, options)` calls helmet, CORS and the shutdown hooks.
  `src/app.factory.ts` builds the app with it for `main.ts` and the tests. It takes the values as
  options, because `shared` does not import from `common`.
- `src/main.ts`: reads the port from the config; `API_PORT` is deleted.
- `jest.config.ts`: a setup file gives the tests their own environment, so they do not need `.env`.
- `src/modules/` appears with the first feature, `AppController` stays until MY-830.

Tests lie in a `tests/` folder next to the code.

## Order

1. `validateEnv`. Tests: a full environment gives typed values; each missing variable is named;
   several mistakes come together; a wrong value is not in the message; `PORT` of `0`, `65536`,
   `4100.5` and an empty string is refused; a slash after an address is dropped; `ftp://` is
   refused.
2. `setupApp`. Tests over HTTP: the storefront and the admin panel get `Access-Control-Allow-Origin`
   with their address; a foreign origin gets none, also in a preflight request; the headers of
   helmet are there; `Strict-Transport-Security` only in production.
3. Docs: the API README, `.env.example`, root README (copying `.env`), `ai/map.md`,
   `ai/rules/api.md`, the stack in `AGENTS.md`.

## Check by hand

Start with a right environment, without `WEB_URL` and with a wrong `PORT`; `pnpm dev` from the root;
Ctrl+C ends the process and frees the port; `pnpm verify` passes without `.env`, as in CI.
