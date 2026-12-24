# Types of the Storefront from the Schema Plan

**Goal:** a request in a `.graphql` file of a feature becomes a typed document, generated from
`apps/api/schema.graphql` without a running API. Linear: MY-884.

## Schema file

- `apps/api/schema.graphql` is committed. It is printed from the app itself, started as
  `app.factory.spec.ts` starts it: fake values of `jest.setup.ts`, the job queue replaced, so no
  database, no `.env` and no port.
- `src/tests/utils/schema.utils.ts` builds the text. `src/tests/schema.spec.ts` compares the file
  with it, so `pnpm test`, `verify` and CI fail when the file is out of date.
- `pnpm schema:write` runs Jest on `src/tests/schema.write.ts`, which writes the file. A separate
  script would need its own way around the environment and the database.

## Generator

- `apps/web/codegen.ts`: plugins `typescript-operations` and `typed-document-node`, one output,
  `src/shared/graphql/generated.ts`. Not the `client` preset: its `graphql()` function and fragment
  masking are for queries written in TypeScript, and Apollo advises against it.
- The output is a `TypedDocumentNode` per operation, with `__typename` as Apollo Client adds it. An
  unknown scalar is an error.
- The output is ignored by git, the formatter and the linter.

## Turborepo

- `codegen`: its inputs are the requests, the config and the schema; its output is the generated
  file. `build` and `test` wait for it, and so does the type check of `web`, through its build.
- `codegen:watch` runs next to `dev` of `web`.

## Order

1. The schema: test, command, file.
2. The generator and the chain.
3. Docs.

## Check

- A request of a probe: an unknown field fails `typecheck`; a field renamed in the API, with the
  file written again, fails it too. Both probes are removed.
- `pnpm dev`: the file follows a change of a request and of the schema.
- A fresh clone: `install --frozen-lockfile`, `verify`, and the steps of CI in its order.
