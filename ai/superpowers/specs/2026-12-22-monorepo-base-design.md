# Monorepo base: design

Date: 2026-12-22 · Status: approved · Linear milestone: `1. Монорепа`

Marks: **[author]** is a decision the author made on 2026-12-22. **[proposed]** is Claude's call;
approving this spec confirms it.

## Intent

Swoosh is rebuilt from scratch as one repository: an online shoe shop with a storefront, an admin
panel and an API. The old project lived in two repositories, so roles, sort options and field rules
were written twice and could drift apart.

This milestone builds the empty base: three apps that start, two shared packages, and the checks
that every later change goes through. It contains no shop features. It is a portfolio project, so
the repository itself must read well to a stranger.

## Goals

- After a fresh clone, `pnpm install` and `pnpm dev` start the three apps and Storybook.
- The same `Button` from `packages/ui` works in the storefront, the admin panel and Storybook.
- One command, `pnpm verify`, runs every check, and GitHub Actions runs the same checks.
- The rules and the map of the repository are written down before product code appears.

## Non-goals

- The API folder layout, environment validation, database, GraphQL and logs: milestone 2.
- Generated GraphQL types and requests from the apps to the API: milestone 3.
- Moving pages, forms or other components from the old project.
- Deployment and Docker images. End-to-end tests.

## Anti-goals

- Packages created "for later". A package exists only when two consumers need it **[author]**.
- Old code copied together with its old patterns.
- A linter chosen for speed that misses mistakes the current tools catch.

## Constraints

- Node 24, at least 24.15: Stylelint 18 requires it. The author's machine has 24.24.
- TypeScript 6.0 in every package **[proposed]**. The latest version is 7.1, but Nest CLI 12 pins
  `~6.0.2`, and typescript-eslint, the fallback linter, supports only versions below 6.1. The
  type-aware part of Oxlint follows TypeScript 7, so the probe below also checks that the two agree
  on our code.
- Windows is the development system, Linux runs CI. Scripts must work on both; line endings are LF.
- `ai/` docs, READMEs, code and commits are in English; tasks are in Russian.
- No `LICENSE` file and no npm publishing metadata. Every package is private.

## Approaches

How the repository is divided:

| Approach                                                      | Trade-off                                                                | Outcome                 |
| ------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------- |
| `web`, `admin` and `api` apps with `shared` and `ui` packages | Admin code never reaches shoppers; two front-end builds to maintain      | **Chosen** **[author]** |
| The admin panel as a section of the Next app                  | One front end fewer; the admin panel gains nothing from server rendering | Rejected                |
| Many small packages: `types`, `utils`, `hooks`, `config`      | Looks tidy; most would have one consumer, and types come from the schema | Rejected                |

How tasks are run **[proposed]**:

| Approach                   | Trade-off                                                                      | Outcome    |
| -------------------------- | ------------------------------------------------------------------------------ | ---------- |
| pnpm workspaces, Turborepo | Cache and task order; needed for "API schema, then types, then builds" later   | **Chosen** |
| pnpm workspaces only       | One tool fewer; the order and the cache would be scripted by hand              | Rejected   |
| Nx                         | More features, more configuration and generated structure than three apps need | Rejected   |

How branches reach `main` **[author]**:

| Approach                        | Trade-off                                                               | Outcome    |
| ------------------------------- | ----------------------------------------------------------------------- | ---------- |
| Rebase and a local fast-forward | Simple for one author; CI reports only after a push                     | **Chosen** |
| Pull requests                   | A visible review history and a CI gate; more steps for every small task | Rejected   |

## Structure

```text
apps/
  api/        @swoosh/api      Nest 12, ES modules
  web/        @swoosh/web      Next 16, App Router
  admin/      @swoosh/admin    React 19 + Vite
packages/
  shared/     @swoosh/shared   constants and pure functions, no dependencies
  ui/         @swoosh/ui       tokens, components, Storybook
ai/           map, rules, decisions, specs and plans
```

Versions used in more than one package live in the pnpm catalog. Every `tsconfig.json` extends
`tsconfig.base.json`: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`,
`noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, `isolatedModules`. The API adds the decorator
options.

Ports **[proposed]**, chosen so that Swoosh and Atrium can run at the same time:

| App       | Port |
| --------- | ---- |
| web       | 3100 |
| api       | 4100 |
| admin     | 5200 |
| Storybook | 6006 |

A taken port is an error, not a silent move to the next one.

## Parts

### Apps

- **api**: starts and answers `GET /` with `{ "name": "Swoosh Store" }`, the name taken from
  `shared`. Nest 12 is published as ES modules, so the app is an ES module too **[proposed]**. `dev`
  restarts on change; `start` runs the build.
- **web**: one placeholder page with the shop name from `shared`, CSS Modules, no Tailwind.
- **admin**: one placeholder page with the same name, CSS Modules, no Tailwind. No router yet.
- React Compiler is on in both front ends and in Storybook, as in the old shop and Atrium
  **[proposed]**.
- Each app has `dev`, `build`, `typecheck`, `test` and a way to run the build: `start`, or `preview`
  in admin. Each has one test that fails if the app or its page does not render or answer. Jest runs
  the tests everywhere **[author]**.

### `@swoosh/shared`

Plain TypeScript for Node and the browser. It compiles to JavaScript in `dist`, because Nest loads
it at run time; types point to the source **[proposed]**.

First contents: the shop name, which all three apps show, so the link to each of them is proven
**[proposed]**; and the limits from the old project: password at least 6 characters, name at most
100, message at most 1000, phone `/^\+?\d{10,15}$/`. The phone rule is tested with valid and invalid
numbers.

No zod **[author]**: the API validates with class-validator and class-transformer and takes the
limits from here. API response types do not belong here; they will come from the GraphQL schema.

### `@swoosh/ui`

The package exposes its source and has no build of its own; Next and Vite compile it **[proposed]**.
A bundle could lose the `'use client'` boundaries Next needs.

The storefront follows the Figma design almost one to one **[author]**, so the design decides the
look and the old code only helps to build it. The design has no admin screens.

- **Tokens**: CSS variables for the values `Button` uses, taken from the color styles of the design:
  Light Black, Dark Black, Light Orange, Dark Orange, plus white and the font family. A token is
  added when a component needs it.
- **Button**: the kinds of the design's UI frame: black, orange and outline ("Stroke Button"); an
  optional icon in a darker square on the right; square corners, label 16 px medium. On hover the
  orange one becomes lighter (`#ff9315`), unlike in the old code. The design shows no disabled or
  keyboard focus state, so these two are added **[proposed]**.
- **Links**: a separate `ButtonLink` renders `<a>` by default and accepts the link component through
  `as`, so the package never imports `next/link` **[proposed]**. The storefront passes Next's
  `Link`.
- **Font**: the design uses Pragmatica, a commercial font. IBM Plex Sans replaces it, as in the old
  shop **[proposed]**, with the Cyrillic subset, which the old shop did not load. The storefront
  loads it with `next/font`, the admin panel and Storybook from the files in `@swoosh/ui`.
- **Storybook** shows every variant and state, with an accessibility panel. The tests of a component
  check its accessibility with `axe-core` and fail on a violation; they do not open Storybook.

The design has white text on the orange button. Its contrast is about 2.9 to 1, and WCAG AA asks for
4.5. The text stays white because the design is followed. The tests cannot measure contrast, the
panel of Storybook reports it, and `ai/decisions/2026-12-24-ui-package.md` records the exception.

### Linter and formatter

Oxlint with type-aware rules, and Oxfmt, if they pass a probe **[proposed]**; ESLint
(typescript-eslint, strict type-checked) and Prettier if they do not. Stylelint checks CSS in both
cases.

The probe is a file with nine mistakes. The Biome trial in Atrium recorded only four of its nine (1
to 4 here); the rest are chosen for this stack.

1. A Drizzle query without `await`.
2. An array inside a template string.
3. A useless `as`.
4. `throw` of a string.
5. A repository method that returns a promise, called without `await`.
6. An async function passed where a function returning nothing is expected.
7. A value of type `any` from `JSON.parse` used without a check.
8. A condition that is always true by its type.
9. A `switch` over a union that misses a case.

Oxlint passes when all of this holds:

- it reports all nine, with options tuned if needed (a Drizzle query is a thenable, not a real
  `Promise`, so the rule may need its option for thenables);
- it reports nothing false on a small correct sample of Nest, React and Drizzle code;
- its automatic fix does not turn a class injected by Nest into `import type`;
- the React hooks and accessibility rules catch one planted mistake each.

ESLint is run on the same file, so the comparison is fair. If both miss a mistake, it does not count
against Oxlint. Oxfmt is judged separately: it must not damage TypeScript, CSS, GraphQL or Markdown
with frontmatter, and a second run must change nothing. If only Oxfmt fails, Prettier replaces it
alone. The result becomes a decision record, and the probe code is deleted.

Style, from the old project: no semicolons, single quotes, trailing commas, width 80 for code. Prose
in Markdown wraps at 100.

Before a commit, only staged files are formatted and linted. Commit messages follow Conventional
Commits; no tool enforces it.

### Turborepo and commands

| Command          | What it does                                                                  |
| ---------------- | ----------------------------------------------------------------------------- |
| `pnpm dev`       | Builds `shared`, then runs it in watch mode with the three apps and Storybook |
| `pnpm build`     | Builds everything in dependency order                                         |
| `pnpm lint`      | Linter and Stylelint                                                          |
| `pnpm format`    | Formats; `format:check` only checks                                           |
| `pnpm typecheck` | Types in every package                                                        |
| `pnpm test`      | Tests in every package                                                        |
| `pnpm verify`    | Format check, lint, types, tests, build                                       |

Turborepo caches `build`, `typecheck` and `test` locally. Environment variables that affect a result
are declared, so a stale build is not reused. The remote cache stays off.

### CI

One GitHub Actions workflow on every push: install with a frozen lockfile, then the checks of
`pnpm verify` as separate steps, so a failure names itself. Node and pnpm versions are read from the
repository. The token can only read the contents, third-party actions are pinned by commit hash, and
a new push cancels the previous run of the same branch. CI is a signal, not a lock on `main`.

It needs a GitHub repository. Creating it, its name and its visibility are the author's decision
when that task starts; until then the work stays local.

### Agent docs

`AGENTS.md` (structure, commands, workflow, tracker), `ai/map.md`, `ai/rules/`, `ai/decisions/`,
`ai/task-template.md`. The rules start from those of Atrium and the old Swoosh, without zod, Prisma
and Mongoose, and only for what this milestone contains or milestone 2 needs at once. A doc never
describes an unbuilt part as existing.

Decisions recorded from the start: the monorepo and its packages; PostgreSQL with Drizzle; GraphQL
from Nest classes; class-validator over zod; the admin panel on Vite.

## Order of work

One Linear issue is one branch, merged after the author's approval by rebase and a local
fast-forward, without pull requests **[author]**.

1. MY-814: repository and workspaces. The first commit holds this spec and the plan.
2. MY-816, agent docs, and MY-815, the linter probe.
3. MY-817, `shared`; then the three empty apps, MY-818 to MY-820, which can go in parallel.
4. MY-821, linter and hooks; MY-822, `ui`; MY-823, Turborepo.
5. MY-825: CI.

## Done when

- A fresh clone installs without errors or engine warnings, and `pnpm dev` starts everything.
- `Button` and `ButtonLink` look and work the same in both apps and Storybook, in development and in
  the builds, by mouse and keyboard, at desktop width and 390 px. A link in the storefront navigates
  without a page reload.
- `pnpm verify` passes on Windows and in CI. A second `pnpm build` without changes comes from the
  cache; a change in `shared` rebuilds the packages that use it.
- A commit with a planted mistake is stopped, and a pushed branch with a type error is red in CI.

## Risks

- **`ui` as source.** Next and Vite may treat CSS Modules or the package's types differently. One
  button in both builds shows this before other components move.
- **Two TypeScript versions.** Oxlint's type information comes from TypeScript 7, the compiler is 6.
  A disagreement on correct code counts as a false report in the probe.
- **Oxfmt is in beta.** Its version is pinned exactly; Prettier is the way back.

## Left to the builder

Exact versions within the limits above, file names inside packages, the test helpers, the hook tool,
the font package, and how `shared` is compiled.
