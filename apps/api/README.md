# @swoosh/api

The API of Swoosh Store: a Nest application in ES modules. It listens on the port from its
environment, 4100 in development, and answers `GET /` with the shop name:

```json
{ "name": "Swoosh Store" }
```

A taken port is an error: the app does not move to another one. On Windows a program that listens on
one address only, such as `127.0.0.1`, does not count as taking it, so both start.

## Environment

Create `.env` next to `.env.example`, which describes every variable. For development:

```dotenv
NODE_ENV=development

PORT=4100

WEB_URL=http://localhost:3100

ADMIN_URL=http://localhost:5200
```

Every variable is required. With a missing or wrong one the app does not start and lists each by
name, without its value.

Of an address only the origin is used. A browser lets only pages from `WEB_URL` and `ADMIN_URL` read
the answers. The tests have their own values in `jest.setup.ts` and do not read `.env`.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/api...`, `pnpm build` and `pnpm test` compile it first.

- `pnpm dev` starts the app and restarts it after each change.
- `pnpm build` compiles to `dist`; `pnpm start` runs the result.
- `pnpm typecheck` and `pnpm test` check the app.
