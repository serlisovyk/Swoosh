# Vulnerable packages (MY-933)

`pnpm audit --prod` reports 1 critical, 3 high and 4 moderate. Only what they need changes, inside
the current major versions.

## Changes

1. `package.json`: `packageManager` goes from `pnpm@12.3.4` to `pnpm@12.30.1`, the newest 12.x
   (fixed from 12.10.0). CI reads the field, so the workflow stays.
2. `pnpm-workspace.yaml`: overrides under `@apollo/server` for `@graphql-tools/merge`, `schema` and
   `utils`.
3. `pnpm-workspace.yaml`: the override `htmlparser2@10>domutils: ^4.1.0`.

## The overrides of `@apollo/server`

A lockfile update does not reach the fix: `@apollo/server` 5.5 asks for `utils` below 12.0.2,
`merge` below 9.2.5 and `schema` below 10.1.2. It does so for Node 20, which the fixed `utils` no
longer supports through its dependency; the project needs Node 24. The three ranges are the versions
`@nestjs/graphql` already brings, so the old copies leave the lockfile. They go when
`@apollo/server` accepts a fixed `utils`.

## The override of `domutils`

`domutils` is fixed only from 4.1.0. It comes through `@react-email/render` > `html-to-text` 10 >
`htmlparser2` 10, which asks for `^3.2.2`, and the newest version of each of the two first ones
still does. `html-to-text` only calls `parseDocument`, which `htmlparser2` does without `domutils`:
it re-exports it and uses `getFeed` for feeds. So replacing `domutils` alone is narrower than
raising `htmlparser2` to a new major. The override goes when `html-to-text` moves to a fixed
`htmlparser2`.

## Check

- Every letter of `EmailService` rendered before and after: the same HTML and text.
- The integration specs of the emails, GraphQL and the payment webhook.
- `pnpm audit --prod`, `pnpm verify`, `pnpm install --frozen-lockfile` with a clean tree.
