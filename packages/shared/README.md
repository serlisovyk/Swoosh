# @swoosh/shared

Constants and pure functions that more than one app uses: the shop name, the limits of form fields,
the phone format, the error codes of the API.

```ts
import { SHOP_NAME } from '@swoosh/shared'
```

## What belongs here

- Only what at least two apps use. Anything else stays in its app.
- Plain TypeScript without dependencies. It runs in Node and in the browser, so nothing that exists
  in only one of them.
- No types of API responses: they will come from the GraphQL schema.

## Structure

`src/constants` holds the constants and `src/types` the types; a topic with more than one file has
its own folder there, such as `field-limits`. `src/index.ts` is the only entry.

## Commands

Run them here, or from the root with `pnpm --filter @swoosh/shared <command>`.

- `pnpm build` compiles to `dist`. Apps load the compiled code; the commands of the root build it
  before them.
- `pnpm dev` compiles again after each change.
- `pnpm typecheck` and `pnpm test` check the package.

Types come from the source, so an editor and a type check see a change without a build. An app that
`tsc` compiles sets its own `rootDir`; otherwise the compiler stops with TS5011.
