# Swoosh Store

An online sneaker shop: a storefront, an admin panel and an API in one repository.

> The project is being rebuilt from scratch.

## Requirements

- Node.js 24, version 24.15 or newer
- pnpm 12

## Getting started

```bash
pnpm install
```

The install stops with an error if the Node.js version does not fit.

Build the shared package once, then start the app you need:

```bash
pnpm --filter @swoosh/shared build
pnpm --filter @swoosh/api dev     # http://localhost:4100
pnpm --filter @swoosh/web dev     # http://localhost:3100
pnpm --filter @swoosh/admin dev   # http://localhost:5200
```

## Checks

```bash
pnpm format:check
pnpm lint
pnpm -r build
pnpm -r typecheck
pnpm -r test
```

`pnpm format` formats the repository. Before a commit, a hook checks and formats the staged files.

## Apps and packages

- [`apps/api`](apps/api/README.md): the API, Nest
- [`apps/web`](apps/web/README.md): the storefront, Next
- [`apps/admin`](apps/admin/README.md): the admin panel, React and Vite
- [`packages/shared`](packages/shared/README.md): constants and pure functions used by several apps

## Documents

- [Design of the monorepo base](ai/superpowers/specs/2026-12-22-monorepo-base-design.md)
- [Decisions and their reasons](ai/decisions/README.md)
- [Instructions for AI agents](AGENTS.md)
