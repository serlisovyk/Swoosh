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

To run the API on <http://localhost:4100>:

```bash
pnpm --filter @swoosh/shared build
pnpm --filter @swoosh/api dev
```

## Checks

```bash
pnpm -r build
pnpm -r typecheck
pnpm -r test
```

## Apps and packages

- [`apps/api`](apps/api/README.md): the API
- [`packages/shared`](packages/shared/README.md): constants and pure functions used by several apps

## Documents

- [Design of the monorepo base](ai/superpowers/specs/2026-12-22-monorepo-base-design.md)
- [Decisions and their reasons](ai/decisions/README.md)
- [Instructions for AI agents](AGENTS.md)
