# Import Alias Plan

**Goal:** the source of the API and of `@swoosh/shared` imports without `.js`, and the API reaches
another folder through `@/`. Linear: MY-865.

`tsc` leaves import paths as they are, and Node needs full file names in ES modules. SWC completes
them and resolves aliases. New library, approved by the author: `@swc/cli`, for development only.

## Changes

- `apps/api`: `builder: swc` in `nest-cli.json`. Nest takes the alias from `tsconfig.json` and
  completes the paths itself, so there is no `.swcrc`.
- `packages/shared`: `swc` builds and watches it with its own `.swcrc`.
- One alias, `@/*` for `apps/api/src/*`. It leads to another folder of `common`, `modules`, `shared`
  or `tests`; inside a folder paths stay relative.
- Both `tsconfig.json` drop `module: NodeNext`, which demands the extension.
- Jest resolves the alias through `moduleNameMapper`.
- `oxfmt.config.ts`: the order by role without `.js`.
- `pnpm dev`: SWC watches only `src`, so the app itself is restarted when `packages/shared/dist`
  changes.

The build no longer checks types; `pnpm typecheck` and CI do.

## Check by hand

`node dist/main.js`; `pnpm dev` with a change in the API and one in `shared`, then Ctrl+C;
`pnpm verify`.
