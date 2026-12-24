# @swoosh/web

The storefront of Swoosh Store: Next with the App Router and the React Compiler, styled with CSS
Modules. For now it has a placeholder home page with the shop name, a 404 page and the screens of an
error.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/web --filter=@swoosh/shared`, `pnpm build` and `pnpm test` compile it
first.

- `pnpm dev` starts the development server on http://localhost:3100.
- `pnpm build` builds the app, and `pnpm start` serves that build on the same port.
- `pnpm typecheck` and `pnpm test` check the package.
- `pnpm codegen` writes `src/shared/graphql/generated.ts` from the `.graphql` files and
  [the schema of the API](../api/schema.graphql); no API has to run. `pnpm codegen:watch` writes it
  again after each change.

From the root, `dev`, `build`, `typecheck` and `test` run the generator themselves; run here, they
do not. A change of the API reaches the types after `pnpm schema:write` in `apps/api`.

Next would write an `AGENTS.md` of its own; `next.config.ts` turns that off, because the
instructions live in the root. The empty icon in `layout.tsx` keeps the browser from asking for a
missing `/favicon.ico`.

A taken port is an error: the server does not move to another one.
