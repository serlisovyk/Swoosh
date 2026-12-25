# API Order in Identity, Platform and Forms Plan (MY-937)

**Goal:** The modules of `identity`, `platform` and `forms` follow the rules of MY-936. Nothing a
client sees changes, except new descriptions in the schema.

No spec: no behavior appears or changes. No new library.

## Order of commits

1. `build`: the roles `models` and `enums` in `oxfmt.config.ts` and in `ai/rules/code-style.md`.
   `pnpm format` changes only the order of imports.
2. `refactor`: `@ObjectType` classes move to `*.models.ts` (`users`, `photos`, `system`, `uploads`
   and the three forms).
3. `refactor`: value sets of GraphQL move to `*.enums.ts`: `USER_ROLE`, `PHOTO_STATE`,
   `INDIVIDUAL_ORDER_STATUS`. Tables of `catalog` and `blog` that import `PHOTO_STATE` by file
   change that one line.
4. `refactor`: order of constants and types; texts used once go in place.
5. `refactor`: `ExchangedPhoto` in `photos.types.ts`.
6. `refactor`: the id of the user is taken once, as `userId`, in `account.service` and
   `auth.service`. No signature needs a change: what takes `user` also needs the email.
7. `feat`: `description` in the options of `TextField`, with its test.
8. `feat`: descriptions of every field, argument, query, mutation and enum of the modules;
   `schema.graphql`.

## Check

The checks of `AGENTS.md`; the specs with the database of the three groups; the schema of `main` and
of the branch are equal with the descriptions removed; no field or argument of the modules is left
without one; `pnpm db:generate` says "No schema changes".
