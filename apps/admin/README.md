# @swoosh/admin

The admin panel of Swoosh Store: React and Vite, with React Compiler. So far it is one placeholder
page with the shop name.

## Commands

Run them here, or from the root with `pnpm --filter @swoosh/admin <command>`. The app loads the compiled
`@swoosh/shared`, so build it first: `pnpm --filter @swoosh/shared build`.

- `pnpm dev` serves the app at <http://localhost:5200> and reloads it on change.
- `pnpm build` compiles to `dist`.
- `pnpm preview` serves the build at the same address.
- `pnpm typecheck` and `pnpm test` check the app.

A taken port is an error for `dev` and `preview`.
