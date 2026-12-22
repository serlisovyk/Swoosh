# @swoosh/api

The API of Swoosh Store: a Nest application in ES modules. It listens on port 4100 and answers
`GET /` with the shop name:

```json
{ "name": "Swoosh Store" }
```

A taken port is an error: the app does not move to another one. On Windows a program that listens on
one address only, such as `127.0.0.1`, does not count as taking it, so both start.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/api...`, `pnpm build` and `pnpm test` compile it first.

- `pnpm dev` starts the app and restarts it after each change.
- `pnpm build` compiles to `dist`; `pnpm start` runs the result.
- `pnpm typecheck` and `pnpm test` check the app.
