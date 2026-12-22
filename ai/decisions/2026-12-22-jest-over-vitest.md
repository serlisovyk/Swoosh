# Jest runs the tests, not Vitest

Date: 2026-12-22 · Status: accepted

## Context

The base started on Vitest. Atrium already uses it; the author wants Jest in this project.

## Decision

- Jest 30 in every app and package. `@swc/jest` compiles the tests, with decorators for Nest and JSX
  for the front ends. Types are checked by `typecheck`, not by the tests.
- `describe`, `test` and `expect` are imported from `@jest/globals`; there are no global names.
- The apps start Jest through Node with `--experimental-vm-modules`. Nest 12 and `@swoosh/shared`
  are ES modules, and Jest 30 cannot load them without the flag.

## Consequences

- Jest does not read `tsconfig.json`: the alias of the API is repeated in `moduleNameMapper`.
- pnpm does not run the install scripts of `@swc/core` and `@parcel/watcher` (`allowBuilds`): both
  ship a ready binary.
- The flag is experimental: an update of Node or Jest can break the tests, so the two are updated on
  their own.
- Each app has its own `jest.config.ts`; Vite's configuration does not apply to the tests.
