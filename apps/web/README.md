# @swoosh/web

The storefront of Swoosh Store: Next with the App Router and the React Compiler, styled with CSS
Modules. For now it is one placeholder page with the shop name.

## Commands

Run them here, or from the root with `pnpm --filter @swoosh/web <command>`.

- `pnpm dev` starts the development server on http://localhost:3100.
- `pnpm build` builds the app, and `pnpm start` serves that build on the same port.
- `pnpm typecheck` and `pnpm test` check the package.

The app loads the compiled code of `@swoosh/shared`: run `pnpm --filter @swoosh/shared build` from
the root before `dev`, `build` or `test` in a fresh clone.

A taken port is an error: the server does not move to another one.
