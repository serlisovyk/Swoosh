# Map

Where things are. The rules are in `ai/rules/`, the reasons in `ai/decisions/`.

## Today

| Path                       | What it is                                              |
| -------------------------- | ------------------------------------------------------- |
| `package.json`             | The pnpm and Node versions, the root TypeScript         |
| `pnpm-workspace.yaml`      | Workspace folders, the catalog of shared versions       |
| `tsconfig.base.json`       | Strict compiler options; every package extends it       |
| `*.config.ts`, `.*rc.json` | In the root: Oxlint, Oxfmt, Stylelint, lint-staged      |
| `oxlint.plugin.ts`         | Our own lint rules                                      |
| `turbo.json`               | Order and cache of `dev`, `build`, `typecheck`, `test`  |
| `codegen.config.ts`        | Types of the requests, for both apps, from the schema   |
| `.github/workflows/ci.yml` | `pnpm verify`, database and browser tests, API deploy   |
| `.../workflows/audit.yml`  | Vulnerable packages: every push and weekly              |
| `.../workflows/codeql.yml` | CodeQL on `main`: every push there and weekly           |
| `.husky/pre-commit`        | Checks and formats the staged files                     |
| `apps/api`                 | `@swoosh/api`: the Nest API, port 4100                  |
| `apps/api/schema.graphql`  | The GraphQL schema, written by `pnpm schema:write`      |
| `apps/api/src/common`      | What Nest creates and features share                    |
| `.../common/access`        | `@Public()`, `@OptionalUser()`, `@CurrentUser()`        |
| `.../common/config`        | Environment variables, checked at start                 |
| `.../common/database`      | The Drizzle client, its pool, the inserted row          |
| `.../common/errors`        | The one format of an error                              |
| `.../common/validation`    | The check of every input and `@TextField()`             |
| `.../common/staff-note`    | The note of the staff on a record, with its version     |
| `.../common/throttler`     | Limits of calls from one address, the usual ones        |
| `.../common/captcha`       | `@Captcha()`, the Turnstile check                       |
| `.../common/jobs`          | Background jobs and schedules, on pg-boss               |
| `.../common/email`         | Letters: their templates and how they are sent          |
| `.../common/telegram`      | The bot: its launch and messages to the owner's chat    |
| `.../common/graphql`       | The Apollo driver, its settings and `@IdArg()`          |
| `.../common/images`        | Sizes of a picture in WebP, on sharp                    |
| `.../common/pagination`    | Numbered pages: `PaginationInput`, `PageModel`, offset  |
| `.../common/storage`       | Files in S3: signed links, copy, read, write, remove    |
| `.../common/logger`        | The logger and the number of a request                  |
| `apps/api/src/modules`     | Features, one folder each, most of them in groups       |
| `.../identity/auth`        | Accounts, sessions, their links by email, access guard  |
| `.../identity/users`       | Users, their roles, passwords, profiles and addresses   |
| `.../identity/account`     | Deletion of the own account                             |
| `.../identity/staff`       | Invitations of the staff and the change of a role       |
| `.../catalog/categories`   | Categories of products                                  |
| `.../catalog/products`     | Products, stock, photos, rating; catalog and CSV        |
| `.../catalog/reviews`      | Reviews of products, their photos and their check       |
| `.../catalog/favorites`    | Favorite products of a user                             |
| `.../sales/cart`           | Carts of guests and buyers                              |
| `.../sales/promo-codes`    | Promo codes and what one takes off a cart               |
| `.../sales/delivery`       | Pickup in a shop, a courier and what they cost          |
| `.../sales/orders`         | Checkout, history of orders, their statuses and CSV     |
| `.../sales/customers`      | One buyer with their orders, for the administrator      |
| `.../sales/payments`       | Payment by Stripe Checkout, refunds, unpaid orders      |
| `.../modules/forms`        | Group: what a visitor sends through a form              |
| `.../forms/requests`       | What custom orders and contact messages share           |
| `.../contact-requests`     | Questions from the contact form, a letter about each    |
| `.../individual-orders`    | Requests for a pair that the catalog does not have      |
| `.../forms/newsletter`     | Addresses left in the newsletter form                   |
| `.../platform/journal`     | The journal: who changed what in the shop, and how      |
| `.../notifications`        | Events for the staff and who has read them              |
| `.../platform/page-titles` | Titles and descriptions of the pages of the site        |
| `.../platform/shop`        | Contacts, pickup shops and delivery prices              |
| `.../platform/uploads`     | Upload of pictures and the files that nothing uses      |
| `.../platform/photos`      | Sizes and files of the photos of products and articles  |
| `.../platform/system`      | Version, database state, `GET /` and `GET /health`      |
| `.../modules/blog`         | Articles of the blog, their covers and photos           |
| `.../modules/bot`          | Answers of the Telegram bot to its commands             |
| `.../modules/search`       | One search across the sections of the panel             |
| `.../modules/statistics`   | Numbers by days and what waits for the staff            |
| `apps/api/src/scripts`     | First administrator, demo data, data of browser tests   |
| `apps/api/src/shared`      | Code without Nest's container                           |
| `apps/api/tests`           | Tests: `unit`, `integration`; helpers in `support`      |
| `apps/api/drizzle`         | SQL migrations, written by drizzle-kit                  |
| `apps/api/Dockerfile`      | The image of the API; `.dockerignore` is in the root    |
| `deploy`                   | The API, nginx and PostgreSQL for a server              |
| `deploy/deploy.sh`         | A new version of the API, or an earlier one             |
| `deploy/backup.sh`         | The nightly copy of the database to R2                  |
| `.../*.dev.yml`            | PostgreSQL 5433 and tests 5434, S3 storage 8334         |
| `.../seaweedfs.dev.json`   | SeaweedFS, the local S3: keys, who reads what           |
| `deploy/ansible`           | The set-up of the server, one playbook                  |
| `deploy/terraform`         | R2, Turnstile and DNS of Cloudflare, in Terraform       |
| `apps/web`                 | `@swoosh/web`: storefront, Next, port 3100              |
| `apps/web/vercel.json`     | The region and the branch that Vercel publishes         |
| `apps/web/src/app`         | Routes, layout, error files, global styles; thin files  |
| `apps/web/src/features`    | Home, catalog, product, cart, blog, sitemap etc.        |
| `apps/web/src/shared`      | Layout, search, session, favorites, forms, styles etc.  |
| `apps/web/src/tests`       | What the tests of the storefront share                  |
| `apps/web/e2e`             | Playwright, Lighthouse; ports 4110, 3110, 4120 and 5210 |
| `apps/web/public`          | Logo, icons, link picture, `llms.txt`, page pictures    |
| `apps/admin`               | `@swoosh/admin`: admin panel, port 5200                 |
| `apps/admin/vercel.json`   | Addresses, headers and the branch that Vercel publishes |
| `apps/admin/src/app`       | The app, its routes, the check of access, error screen  |
| `apps/admin/src/pages`     | One folder per page                                     |
| `apps/admin/src/features`  | `auth`, `notifications`, `search`, one per menu section |
| `apps/admin/src/shared`    | Apollo client, config, session, shell with the menu     |
| `.../shared/conflict`      | A record that someone changed meanwhile                 |
| `.../shared/csv`           | The "Download CSV" button of a list                     |
| `.../shared/list`          | What lists share: the address, tabs, search, pages      |
| `.../shared/photos`        | The photos of a record: choice, upload, order           |
| `.../shared/record`        | What the pages of a record share                        |
| `.../shared/staff-note`    | The note of the staff on a record                       |
| `.../shared/unsaved-work`  | What keeps unsaved changes of a page                    |
| `apps/admin/src/tests`     | What the tests of the panel share                       |
| `packages/shared`          | `@swoosh/shared`: labels, errors, limits, photo rules   |
| `packages/forms`           | `@swoosh/forms`: a form from a list of fields           |
| `packages/ui`              | `@swoosh/ui`: tokens, components, Markdown; port 6006   |
| `assets`                   | The demo of the root README                             |
| `AGENTS.md`                | Entry for AI agents; `CLAUDE.md` imports it             |
| `ai/workflow.md`           | Steps of a task, one or several at once                 |
| `ai/task-template.md`      | Structure of a task in the tracker                      |
| `ai/rules/`                | What must hold in the code and the docs                 |
| `ai/prompts/`              | First messages for agent sessions                       |
| `ai/skills/`               | Playbooks; `.claude/skills/` only points to them        |
| `ai/decisions/`            | Decisions with reasons; `ai/design-differences.md` too  |
| `ai/superpowers/specs/`    | Designs                                                 |
| `ai/superpowers/plans/`    | Plans of tasks                                          |

In `turbo.json`, `build` and `test` wait for `codegen`, the type check of `web` waits for its build,
because Next writes both to `.next`, and the watcher of `shared` waits for the first build, because
both write to `dist`.

A taken port is an error, not a silent move to the next one.

## Borders

- `apps/*` may use `packages/*`. A package never imports from an app, an app never from another app.
- `shared` has no dependencies and runs in Node and in the browser.
- `ui` knows nothing about Next: no import of `next/*`.
- Types of API responses come from the GraphQL schema, not from `shared`.

## Left out on purpose

- Packages without two consumers, such as `types`, `utils`, `hooks` or `config`.
- Tailwind, UI kits and CSS-in-JS.
- zod: `ai/decisions/2026-12-22-class-validator-over-zod.md`.
- A state manager: `ai/decisions/2026-12-23-no-state-manager.md`.
- A license file and npm publishing metadata: every package is private.
