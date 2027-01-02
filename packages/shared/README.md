# @swoosh/shared

Constants and pure functions that more than one app uses: the shop name, the limits of form fields
and pages, the formats of a phone and a slug, the errors of the API and their texts, the labels of
an order and its address, how a price and a date are shown, the types of a photo and the check of
its file, the checks of an inner address and of an environment variable.

```ts
import { SHOP_NAME } from '@swoosh/shared'
```

## What belongs here

- What more than one app uses. A limit, a label or a code of an error stays with the others of its
  set, also when one app reads it so far. Anything else stays in its app.
- Plain TypeScript without dependencies. It runs in Node and in the browser, so nothing that exists
  in only one of them.
- No types of API responses: they come from the GraphQL schema.

## Structure

`src/constants` holds the constants, `src/types` the types and `src/utils` the functions; a topic
with more than one file has its own folder there, such as `field-limits`. `src/index.ts` is the only
entry.

## Commands

Run them here, or from the root with `pnpm --filter @swoosh/shared <command>`.

- `pnpm build` compiles to `dist`. Apps load the compiled code; the commands of the root build it
  before them.
- `pnpm dev` compiles again after each change.
- `pnpm typecheck` and `pnpm test` check the package.

Types come from the source, so an editor and a type check see a change without a build.
