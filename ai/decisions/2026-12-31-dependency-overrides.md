# A vulnerable package deep in the tree is raised by an override

Date: 2026-12-31 · Status: accepted

## Context

`pnpm audit --prod` finds vulnerabilities in packages that we do not install ourselves. Sometimes
the newest version of the package that brings them still asks for a vulnerable one, so no update
helps.

## Decision

`overrides` in `pnpm-workspace.yaml` raise only that package, only under the one that asks for it.

| Override                                      | Why                                                               | Goes when                                  |
| --------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------ |
| `@apollo/server` > `merge`, `schema`, `utils` | It keeps old versions of `@graphql-tools` for the sake of Node 20 | it accepts `utils` 12.0.2 or later         |
| `htmlparser2@10` > `domutils`                 | It asks for 3.x, the fix is only in 4.1.0                         | `html-to-text` takes a fixed `htmlparser2` |
| `@nestjs/graphql` > `ws`                      | 14.3.2 asks for exactly 8.23.1; the fix is in 8.23.4              | it asks for `ws` 8.23.4 or later           |

Rejected: `audit.ignore`, when a fixed version exists and works. Our API opens no WebSocket, so the
risk of `ws` is small, but an ignored entry hides the next vulnerability of the package from a
reader, and the override costs one line.

## Consequences

- We run versions that the authors of these packages did not test together. The whole set of checks
  runs after an override is added or changed.
- When a milestone ends, the overrides are looked at together with `audit.ignore`.
