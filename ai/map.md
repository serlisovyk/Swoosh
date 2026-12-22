# Map

Where things are. The rules are in `ai/rules/`, the reasons in `ai/decisions/`.

## Today

There is no app or package yet, only the workspace setup and the docs.

| Path                    | What it is                                        |
| ----------------------- | ------------------------------------------------- |
| `package.json`          | The pnpm and Node versions, the root TypeScript   |
| `pnpm-workspace.yaml`   | Workspace folders, the catalog of shared versions |
| `tsconfig.base.json`    | Strict compiler options; every package extends it |
| `AGENTS.md`             | Entry for AI agents; `CLAUDE.md` imports it       |
| `ai/workflow.md`        | Steps of a task, one or several at once           |
| `ai/task-template.md`   | Structure of a task in the tracker                |
| `ai/rules/`             | What must hold in the code and the docs           |
| `ai/prompts/`           | First messages for agent sessions                 |
| `ai/skills/`            | Playbooks; `.claude/skills/` only points to them  |
| `ai/decisions/`         | Dated decisions with their reasons                |
| `ai/superpowers/specs/` | Designs                                           |
| `ai/superpowers/plans/` | Plans of tasks                                    |

## Planned

| Path              | Package          | What it will be                      | Port            | Task   |
| ----------------- | ---------------- | ------------------------------------ | --------------- | ------ |
| `packages/shared` | `@swoosh/shared` | Constants and pure functions         | none            | MY-817 |
| `apps/api`        | `@swoosh/api`    | Nest API                             | 4100            | MY-818 |
| `apps/web`        | `@swoosh/web`    | Storefront, Next                     | 3100            | MY-819 |
| `apps/admin`      | `@swoosh/admin`  | Admin panel, React and Vite          | 5200            | MY-820 |
| `packages/ui`     | `@swoosh/ui`     | Design tokens, components, Storybook | 6006, Storybook | MY-822 |

A taken port is an error, not a silent move to the next one.

## Borders

- `apps/*` may use `packages/*`. A package never imports from an app, an app never from another app.
- `shared` has no dependencies and runs in Node and in the browser.
- `ui` knows nothing about Next: no import of `next/*`.
- Types of API responses will come from the GraphQL schema, not from `shared`.

## Left out on purpose

- Packages without two consumers, such as `types`, `utils`, `hooks` or `config`.
- Tailwind, UI kits and CSS-in-JS.
- zod: `ai/decisions/2026-12-22-class-validator-over-zod.md`.
- A license file and npm publishing metadata: every package is private.
