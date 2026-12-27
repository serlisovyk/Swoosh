# Swoosh Store

[![CI](https://github.com/serlisovyk/Swoosh/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/serlisovyk/Swoosh/actions/workflows/ci.yml)

An online sneaker shop: a storefront, an admin panel and an API in one repository.

The storefront: [swoosh.serlisovyk.dev](https://swoosh.serlisovyk.dev). It is a demo, not a real
shop. The server of its API is planned (MY-949); until then the pages open without products.

> The project is being rebuilt from scratch.

## Requirements

- Node.js 24, version 24.15 or newer
- pnpm 12
- Docker, for the development database and file storage of the API

## Getting started

```bash
pnpm install
```

The install stops with an error if the Node.js version does not fit. Then create `apps/api/.env`:
its [README](apps/api/README.md#environment) lists the values, and
[how to start the database and the file storage](apps/api/README.md#database). The storefront does
not build without `apps/web/.env`: its [README](apps/web/README.md#environment) lists the values.

Start everything, or one app:

```bash
pnpm dev                                                 # everything; Ctrl+C stops it
pnpm dev --filter=@swoosh/api --filter=@swoosh/shared    # http://localhost:4100
pnpm dev --filter=@swoosh/web --filter=@swoosh/shared    # http://localhost:3100
pnpm dev --filter=@swoosh/admin --filter=@swoosh/shared  # http://localhost:5200
pnpm dev --filter=@swoosh/ui                             # Storybook, http://localhost:6006
```

The second filter picks up a change in `shared` too.

## Checks

```bash
pnpm verify   # formatting, types, tests, build, linter
```

`pnpm test:integration` runs the tests that need the database; `verify` leaves them out.
`pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm lint` run one part. `pnpm format` formats the
repository. Before a commit, a hook checks and formats the staged files.

`pnpm test:e2e` walks the shop in a browser on a desktop and on a phone and checks three pages with
Lighthouse; it needs the containers and a browser of its own, see
[browser tests](apps/web/README.md#browser-tests).

## Apps and packages

- [`apps/api`](apps/api/README.md): the API, Nest
- [`apps/web`](apps/web/README.md): the storefront, Next
- [`apps/admin`](apps/admin/README.md): the admin panel, React and Vite
- [`packages/shared`](packages/shared/README.md): constants and pure functions used by several apps
- [`packages/ui`](packages/ui/README.md): design tokens and components, Storybook
- [`packages/forms`](packages/forms/README.md): forms built from a list of fields

[`deploy`](deploy/README.md) runs the API, nginx and PostgreSQL together, as on a server, and
describes the settings of Cloudflare in Terraform.

## Documents

- [Design of the monorepo base](ai/superpowers/specs/2026-12-22-monorepo-base-design.md)
- [Decisions and their reasons](ai/decisions/README.md)
- [Instructions for AI agents](AGENTS.md)
