# Agent Instructions

The instructions for every AI agent in this repository. Shared knowledge lives in `ai/`. Chat with
the author in Russian; tasks are in Russian; code, commits and docs are in English.

## Project

Swoosh Store is an online sneaker shop: a storefront, an admin panel and an API in one pnpm
monorepo, in strict TypeScript. It is rebuilt from scratch and is a portfolio project of one
developer: clean, practical, proportional code that a stranger can read. The storefront follows its
Figma design almost one to one, with English texts in place of its Russian ones.

`ai/map.md` says what exists today. In the table below, a row that names a task or a milestone is
still planned.

## Stack

| Area              | Choice                                               | Added by |
| ----------------- | ---------------------------------------------------- | -------- |
| Workspaces        | pnpm 12 with a catalog of shared versions            | in place |
| Language          | TypeScript 6.0, strict; Node 24, at least 24.15      | in place |
| Linter, formatter | Oxlint with type-aware rules, Oxfmt                  | in place |
| CSS linter        | Stylelint                                            | in place |
| Commit hook       | Husky and lint-staged                                | in place |
| Shared code       | `@swoosh/shared`: constants and pure functions       | in place |
| API               | Nest 12, ES modules                                  | in place |
| Storefront        | Next 16, App Router                                  | in place |
| Admin panel       | React 19 and Vite                                    | in place |
| Admin routes      | React Router 8, routes as an object                  | in place |
| Components        | `@swoosh/ui`: own components, CSS Modules, Storybook | in place |
| Icons             | `lucide-react`, used only inside `@swoosh/ui`        | in place |
| Charts            | Recharts, used in one folder of the admin panel      | in place |
| Font              | IBM Plex Sans, files in `@swoosh/ui`                 | in place |
| Accessibility     | `axe-core` in the tests of `@swoosh/ui`              | in place |
| Browser tests     | Playwright in Chromium, with axe                     | in place |
| Page checks       | Lighthouse through `@lhci/cli`, on the same servers  | in place |
| Bundle size       | `size-limit`, on the builds of both front ends       | in place |
| Tests             | Jest, compiled by SWC                                | in place |
| Build             | SWC for the API and the shared code                  | in place |
| API image         | Docker, `node:24-alpine`; kept in GitHub Packages    | in place |
| Server            | Docker Compose, nginx, certbot                       | in place |
| Front-end hosts   | Vercel, for the storefront and the admin panel       | in place |
| Task runner       | Turborepo                                            | in place |
| Cloud settings    | Terraform: R2, Turnstile and DNS in Cloudflare       | in place |
| Server set-up     | Ansible, run from WSL                                | in place |
| CI                | GitHub Actions                                       | in place |
| Security checks   | `pnpm audit` and CodeQL, in GitHub Actions           | in place |
| Database          | PostgreSQL 18 and Drizzle, through `pg`              | in place |
| Background jobs   | pg-boss on the same PostgreSQL                       | in place |
| Emails            | Resend; templates with React Email                   | in place |
| API style         | GraphQL, Apollo, schema generated from Nest classes  | in place |
| GraphQL types     | GraphQL Code Generator                               | in place |
| GraphQL client    | Apollo Client, and the `rxjs` that it needs          | in place |
| Validation        | class-validator and class-transformer                | in place |
| API settings      | `@nestjs/config`; security headers from helmet       | in place |
| Password hashes   | argon2                                               | in place |
| Forms             | `@swoosh/forms`, on React Hook Form                  | in place |
| Markdown          | `react-markdown`, used only inside `@swoosh/ui`      | in place |
| Captcha           | Cloudflare Turnstile, `@marsidev/react-turnstile`    | in place |
| Payments          | Stripe Checkout, test mode only                      | in place |
| Rate limits       | `@nestjs/throttler`, counted in memory               | in place |
| Files             | S3 through the AWS SDK; SeaweedFS in development     | in place |
| Pictures          | sharp; sizes in WebP                                 | in place |
| Telegram bot      | Telegraf, through nestjs-telegraf                    | in place |

A part arrives with its task: do not install it earlier. A library that is not in the table needs
the author's yes.

## Read first

- `ai/map.md`: where things are, what is planned, what is left out on purpose.
- `ai/workflow.md`: the steps of a task, also when several run at once.
- `ai/rules/git.md` and `ai/rules/definition-of-done.md`: branches and commits; the gate before
  handing over.
- `ai/skills/README.md`: playbooks for work that repeats. `ai/prompts/README.md`: messages that
  start an agent on one task or a batch.
- The rules of what you touch: `ai/rules/code-style.md` (always), `ai/rules/api.md` and its parts
  `api-data.md` and `api-jobs.md`, `ai/rules/react.md` and its part `react-data.md`,
  `ai/rules/css.md`, `ai/rules/testing.md`, `ai/rules/docs.md`.
- `ai/decisions/README.md`: what was decided and why. Read the record before you change or restore
  what it covers.
- `ai/superpowers/` keeps specs and plans. Read only the one of the task at hand. MY-814 to MY-825
  share `ai/superpowers/specs/2026-12-22-monorepo-base-design.md`: read "Order of work" and the part
  about your task.

## What never bends

- No task work on `main`: one task is one branch.
- A plan before code, for anything beyond a small change in one file.
- The author approves every merge explicitly. Merges are local; no pull requests; `main` is never
  force-pushed.
- Creating a remote repository, pushing to it for the first time and publishing anything need the
  author's yes.
- A check is reported as passed only when its command ran and passed.

## Tracker

Linear, team `MY`, project **Swoosh**. A task is `MY-<n>`, a milestone is a stage of work. This is
the only place that describes the tracker.

- A new task goes straight to `Todo` and follows `ai/task-template.md`.
- `In Progress`: the work has started. `In Review`: it is handed to the author. `Done`: it is
  approved and merged.

## Checks

- `pnpm install --frozen-lockfile` passes and leaves `git status` clean.
- `pnpm verify` passes: formatting, types, build, tests with coverage, size of both front ends,
  linter. The linter is last: it reads the types that the build of Next generates. `pnpm format`
  fixes the formatting.
- `pnpm test:integration` passes when the change touches the database; it needs `pnpm db:up` in
  `apps/api`. CI always runs it.
- `pnpm test:e2e` passes when the change touches what the browser tests walk through or what
  Lighthouse checks; it needs `pnpm db:up` and the browser, see `apps/web/README.md`. CI always runs
  it.
- `terraform fmt -check` and `terraform validate` pass in `deploy/terraform/cloudflare` when the
  change touches it. They need no keys after `terraform init -backend=false`.
- `ansible-lint` passes in `deploy/ansible` when the change touches it; it runs in WSL, see
  `deploy/README.md`.
- Between commits, one package and what depends on it:
  `pnpm turbo run typecheck test --filter=...@swoosh/shared`.

Turborepo takes the result of an unchanged package from its cache. A task that adds a tool adds its
command to `verify`; one that reads an environment variable at build time declares it in
`turbo.json`.

## Security checks

They run on GitHub, on every push of a branch or weekly, and need the network, so they are not part
of `pnpm verify`.

- `.github/workflows/audit.yml` fails on a high or critical vulnerability in what goes to production
  (`pnpm audit --prod --audit-level high`). The rest, development tools included, leaves the job
  green: the list is in the log of its step.
- `.github/workflows/codeql.yml` reads the TypeScript of `main`; alerts are on the Security tab.
- A finding that can not be fixed yet is put off, the check stays on. A package: its id in
  `audit.ignore` of `pnpm-workspace.yaml`, with the date and the reason in a comment above it. A
  CodeQL alert: dismissed on the Security tab with a reason and a comment.
- What was put off is looked at again when a milestone ends: an entry whose fix is out is removed.
