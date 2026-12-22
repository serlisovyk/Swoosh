# Swoosh Store

An online sneaker shop: a storefront, an admin panel and an API in one repository.

> The project is being rebuilt from scratch. The repository has no apps yet.

## Requirements

- Node.js 24, version 24.15 or newer
- pnpm 12

## Getting started

```bash
pnpm install
```

The install stops with an error if the Node.js version does not fit.

## Checks

```bash
pnpm -r typecheck
pnpm -r test
pnpm -r build
```

## Packages

- [`packages/shared`](packages/shared/README.md): constants and pure functions used by several apps

## Documents

- [Design of the monorepo base](ai/superpowers/specs/2026-12-22-monorepo-base-design.md)
- [Decisions and their reasons](ai/decisions/README.md)
- [Instructions for AI agents](AGENTS.md)
