# Swoosh Store

[![CI](https://github.com/serlisovyk/Swoosh/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/serlisovyk/Swoosh/actions/workflows/ci.yml)

An online sneaker shop: a storefront, an admin panel and an API in one repository.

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
[how to start the database and the file storage](apps/api/README.md#database).

Start everything, or one app:

```bash
pnpm dev                             # all three; Ctrl+C stops them
pnpm dev --filter=@swoosh/api...     # http://localhost:4100
pnpm dev --filter=@swoosh/web...     # http://localhost:3100
pnpm dev --filter=@swoosh/admin...   # http://localhost:5200
```

The dots after a name add the packages it uses, so a change in `shared` is picked up too.

## Checks

```bash
pnpm verify   # formatting, types, tests, build, linter
```

`pnpm test:integration` runs the tests that need the database; `verify` leaves them out.
`pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm lint` run one part. `pnpm format` formats the
repository. Before a commit, a hook checks and formats the staged files.

## Apps and packages

- [`apps/api`](apps/api/README.md): the API, Nest
- [`apps/web`](apps/web/README.md): the storefront, Next
- [`apps/admin`](apps/admin/README.md): the admin panel, React and Vite
- [`packages/shared`](packages/shared/README.md): constants and pure functions used by several apps

## Documents

- [Design of the monorepo base](ai/superpowers/specs/2026-12-22-monorepo-base-design.md)
- [Decisions and their reasons](ai/decisions/README.md)
- [Instructions for AI agents](AGENTS.md)
