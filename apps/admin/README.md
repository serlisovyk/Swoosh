# @swoosh/admin

The admin panel of Swoosh Store: React and Vite, with React Compiler. So far it is one placeholder
page with the shop name.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/admin --filter=@swoosh/shared`, `pnpm build` and `pnpm test` compile it
first.

- `pnpm dev` serves the app at <http://localhost:5200> and reloads it on change.
- `pnpm build` compiles to `dist`.
- `pnpm preview` serves the build at the same address.
- `pnpm typecheck` and `pnpm test` check the app.

A taken port is an error for `dev` and `preview`.
