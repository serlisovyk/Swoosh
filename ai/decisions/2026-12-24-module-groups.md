# Modules of the API in groups, its tests next to src

Date: 2026-12-24 · Status: accepted

## Context

Nineteen modules lay side by side in `modules`, and nothing showed which belong together. The tests
lay in `tests/` folders between the code.

## Decision

- Modules are gathered in groups with a module and an index each, as in Atrium: `identity`,
  `catalog`, `sales`, `forms`, `platform`. `blog` stays alone.
- The tests of `apps/api` lie in `apps/api/tests`: `unit`, `integration` and `support`.

Rejected:

- A flat list of modules: it grows with every feature and hides what depends on what.
- Tests next to the code, as in the packages and the front ends: with the integration tests and
  their helpers the API has too many test files to read around.

## Consequences

- A new module goes into a group, or stays in `modules` when none fits.
- `src` holds only what is built: the build needs no list of what to leave out.
- A test names the code it covers by the alias, so a move of the code changes its imports.
