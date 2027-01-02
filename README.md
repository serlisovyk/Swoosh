# Swoosh Store

👟 An online sneaker shop: a storefront, an admin panel and an API in one repository.

**[▶ Open the shop](https://swoosh.serlisovyk.dev)**

![Swoosh Store: the home page with a color to pick, the men's skateboarding shoes, a product with a chosen size and the cart](assets/demo.gif)

Swoosh is a pnpm monorepo in strict TypeScript: a NestJS GraphQL API on PostgreSQL, a Next.js
storefront built almost one to one from a Figma design, and packages with the components, the forms
and the code they share. A visitor finds a pair, puts it into the cart and orders it with or without
an account; orders, payments, letters and a Telegram bot work behind it.

The photos of the products are of Amazon Berkeley Objects:
[authors and license](apps/web/README.md#-pictures).

It is a portfolio project, not a real shop. Its [admin panel](https://admin.swoosh.serlisovyk.dev)
is online too. The names of the products are invented.

## ✨ Features

- A catalog with search, sorting and filters by category, size, price, color and material
- Product pages with photos, stock by color and size, similar products and reviews with photos
- A cart and favorites that work without an account
- Promo codes with an end date, a minimum sum and a limit of uses
- Checkout as a guest or signed in, with pickup from a shop or a courier
- Online payment through Stripe Checkout in test mode, refunds, and unpaid orders cancelled by a job
- An account: registration, email confirmation, password reset, profile, address, order history and
  its deletion
- A blog, a contact form, a form for a pair that the catalog does not have, and a newsletter form
- Letters about orders and accounts, and a Telegram bot that writes to the owner about new orders,
  payments and reviews
- Metadata, schema.org data, a sitemap and `llms.txt` for search engines and link previews
- A responsive layout, keyboard support, and axe and Lighthouse checks on every push
- An admin panel for the staff: a home page with what waits and charts of the sales, orders and
  requests, the catalog, and a journal of changes

## 🧰 Tech Stack

- Node.js 24, TypeScript (strict), pnpm workspaces, Turborepo
- NestJS 12, GraphQL with Apollo Server, PostgreSQL 18 with Drizzle, pg-boss, class-validator
- Next.js 16 with the App Router, React 19 with the React Compiler, Apollo Client, GraphQL Code
  Generator, React Hook Form
- An own component library on CSS Modules, with Storybook; no UI kit
- Recharts for the charts of the admin panel
- Stripe Checkout, Resend and React Email, Telegraf, Cloudflare Turnstile
- S3 file storage: Cloudflare R2, SeaweedFS in development; pictures by sharp
- Jest, Testing Library, Playwright, axe, Lighthouse, size-limit
- Oxlint, Oxfmt, Stylelint, Husky, lint-staged
- Docker Compose, nginx, Terraform, Vercel, GitHub Actions, CodeQL

## 🏁 Quick Start

You need Node.js 24, version 24.15 or newer, pnpm 12 and Docker. The install stops with an error if
the version of Node.js does not fit.

1. Install the packages:

   ```bash
   pnpm install
   ```

2. Create `apps/api/.env`, `apps/web/.env` and `apps/admin/.env`. The READMEs of the
   [API](apps/api/README.md), of the [storefront](apps/web/README.md) and of the
   [admin panel](apps/admin/README.md) list the values under Environment Variables. The API and the
   storefront need the same `WEB_SERVER_SECRET`. To start without accounts of your own, leave out
   the lines of Stripe and Telegram and make up a `RESEND_API_KEY`: then the shop has no online
   payment, and its letters are not sent.

3. Start the database and the file storage, apply the migrations and build:

   ```bash
   pnpm --filter @swoosh/api db:up
   pnpm --filter @swoosh/api db:migrate
   pnpm build
   ```

4. Create the [first administrator](apps/api/README.md#-administrator), then start everything;
   Ctrl+C stops it:

   ```bash
   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=<password> pnpm --filter @swoosh/api admin:create
   pnpm dev
   ```

   In PowerShell set `$env:ADMIN_EMAIL` and `$env:ADMIN_PASSWORD` first. The shop starts empty: the
   administrator adds the categories and the products in the admin panel.

| App             | Address                 | Alone                                                     |
| --------------- | ----------------------- | --------------------------------------------------------- |
| The storefront  | <http://localhost:3100> | `pnpm dev --filter=@swoosh/web --filter=@swoosh/shared`   |
| The API         | <http://localhost:4100> | `pnpm dev --filter=@swoosh/api --filter=@swoosh/shared`   |
| The admin panel | <http://localhost:5200> | `pnpm dev --filter=@swoosh/admin --filter=@swoosh/shared` |
| Storybook       | <http://localhost:6006> | `pnpm dev --filter=@swoosh/ui`                            |

The second filter picks up a change in `shared` too.

## 📁 Project Structure

```text
apps/
  api/        the GraphQL API: NestJS, Drizzle, background jobs
  web/        the storefront: Next.js
  admin/      the admin panel: React and Vite
packages/
  ui/         design tokens and components, Storybook
  forms/      forms built from a list of fields
  shared/     constants and pure functions used by several apps
deploy/       the API, nginx and PostgreSQL in Docker Compose; Cloudflare in Terraform
ai/           rules, decisions, designs and plans, the map of the repository
assets/       the demo above and the picture of the deploy
```

Each app and package has a README: [api](apps/api/README.md), [web](apps/web/README.md),
[admin](apps/admin/README.md), [ui](packages/ui/README.md), [forms](packages/forms/README.md),
[shared](packages/shared/README.md), [deploy](deploy/README.md). [`ai/map.md`](ai/map.md) maps the
folders in detail.

## 🚀 Scripts

Run them in the root:

| Script                  | What it does                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm dev`              | starts every app and Storybook, and restarts on a change                                 |
| `pnpm verify`           | `format:check` and all below down to `lint`                                              |
| `pnpm format`           | formats the repository with Oxfmt; `pnpm format:check` only checks                       |
| `pnpm typecheck`        | checks the types of every package                                                        |
| `pnpm build`            | builds the apps, the shared code and Storybook                                           |
| `pnpm test`             | unit and component tests, without a database                                             |
| `pnpm test:coverage`    | the same tests; fails when a package falls below the coverage in its `jest.config.ts`    |
| `pnpm size`             | compares the built storefront and admin panel with `.size-limit.json`                    |
| `pnpm lint`             | Oxlint with type-aware rules, Stylelint; `pnpm lint:fix` fixes what it can               |
| `pnpm test:integration` | tests of the API with the database and the storage of `db:up`                            |
| `pnpm test:e2e`         | the shop in a browser and Lighthouse: [browser tests](apps/web/README.md#-browser-tests) |

## 🔄 CI

GitHub Actions runs on every push what `pnpm verify` runs, coverage and sizes included, the tests
with PostgreSQL and SeaweedFS, the browser tests on a desktop and on a phone, and Lighthouse. A
second workflow fails on a high or critical vulnerability in the production packages, and CodeQL
reads the code of `main`.

Before a commit, Husky and lint-staged check and format the staged files. Vercel publishes the
storefront and the admin panel after a push of `main`.

## 🧱 Architecture Notes

- **Types from one schema.** NestJS classes produce the GraphQL schema, and the storefront generates
  the types of its requests from that file, so a changed field breaks the build and not the page.
- **Reads on the server, writes from the browser.** The catalog and the blog come in the HTML from
  the server of Next.js; the cart, the forms and the account talk to the API directly.
- **PostgreSQL does the work of a queue.** Letters, messages, refunds and cleanups are pg-boss jobs
  in the same database, without Redis.
- **Sessions live in the database** behind an `HttpOnly` cookie, so a session can be ended at once.
- **Files go straight to S3** by a signed link; the API checks what arrived. Photos of reviews lie
  in a private bucket and open by links that work for an hour.
- **Borders.** An app never imports from another app, and `ui` knows nothing about Next.js.

Each choice, with what was rejected, has a record in [`ai/decisions/`](ai/decisions/README.md).

## 🤖 AI Workflow

I plan each task, review every change and decide what ships; Claude Code is the coding assistant I
work with. The process lives in the repository:

| Part                                      | What it holds                                    |
| ----------------------------------------- | ------------------------------------------------ |
| [`AGENTS.md`](AGENTS.md)                  | The rules of the project and what never bends    |
| [`ai/workflow.md`](ai/workflow.md)        | How a task goes from the tracker to `main`       |
| [`ai/rules/`](ai/rules)                   | How the code, the tests and the docs are written |
| [`ai/decisions/`](ai/decisions/README.md) | Why things are the way they are                  |

Every change goes the same way: a task → a plan → the tests and the code on its own branch → checks
and a review → my approval → a local merge into `main`.
