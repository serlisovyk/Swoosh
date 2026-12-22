# @swoosh/web

The storefront of Swoosh Store: Next with the App Router and the React Compiler, styled with CSS
Modules. For now it is one placeholder page with the shop name.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/web...`, `pnpm build` and `pnpm test` compile it first.

- `pnpm dev` starts the development server on http://localhost:3100.
- `pnpm build` builds the app, and `pnpm start` serves that build on the same port.
- `pnpm typecheck` and `pnpm test` check the package.

Next would write an `AGENTS.md` of its own; `next.config.ts` turns that off, because the
instructions live in the root. The empty icon in `layout.tsx` keeps the browser from asking for a
missing `/favicon.ico`.

A taken port is an error: the server does not move to another one.
