# Decisions

What was decided, when and why, so that a settled question is not opened again by accident. Rules
(`ai/rules/`) say what to do now; a decision says why.

One decision is one file, `<date>-<slug>.md`: a title, a line with the date and the status, then
**Context**, **Decision** and **Consequences**. Rejected options are named with their reason. About
50 lines at most.

## Status

- `accepted`: in force and built.
- `accepted, not built`: agreed now, built by a later task, which changes the status.

A decision is changed by a new record that says what it replaces; the old file is deleted, git keeps
it.

## When to add one

- "We will not do X" or "always Y".
- An option chosen over a real alternative that someone may suggest again.
- Something removed on purpose.

Not for details of one task or for what a rule or the map already says. An agent proposes a record
without being asked; the author confirms it.

## Records

- [One repository for three apps and two packages](2026-12-22-monorepo.md)
- [The admin panel is a separate Vite app](2026-12-22-admin-on-vite.md)
- [PostgreSQL with Drizzle](2026-12-22-postgresql-with-drizzle.md)
- [GraphQL with the schema built from Nest classes](2026-12-22-graphql-from-classes.md)
- [class-validator instead of zod](2026-12-22-class-validator-over-zod.md)
- [Apollo as the GraphQL driver](2026-12-22-apollo-driver.md)
- [Oxlint and Oxfmt instead of ESLint and Prettier](2026-12-22-oxlint-and-oxfmt.md)
- [Jest runs the tests, not Vitest](2026-12-22-jest-over-vitest.md)
- [SWC builds the API and the shared code](2026-12-22-swc-build.md)
- [pg-boss for background jobs, no Redis](2026-12-23-pg-boss.md)
- [Resend and React Email for the letters](2026-12-23-resend-react-email.md)
- [Own logger on top of Nest's, no logging library](2026-12-22-own-logger.md)
- [A session in the database, not tokens](2026-12-23-sessions-in-database.md)
- [Files in S3, sent by the browser with a signed PUT](2026-12-23-s3-storage.md)
- [Apollo Client in both front ends](2026-12-23-apollo-client.md)
- [The storefront reads on the server and writes from the browser](2026-12-23-storefront-data.md)
- [Closed pages are guarded in the app, not in a proxy](2026-12-23-front-end-access.md)
- [Forms: one package, `@swoosh/forms`, on React Hook Form](2026-12-26-forms-package.md)
- [No state manager](2026-12-23-no-state-manager.md)
- [Own components, toasts and sliders included](2026-12-23-own-components.md)
- [React Router in the admin panel](2026-12-23-react-router.md)
- [What belongs in `@swoosh/ui`, its icons and its colors](2026-12-24-ui-package.md)
- [The shop speaks English only](2026-12-24-english-shop.md)
- [The rating of a product is counted, not stored](2026-12-24-rating-counted.md)
- [Photos of reviews lie in a private bucket](2026-12-24-private-review-photos.md)
- [Online payment on the page of Stripe Checkout](2026-12-24-stripe-checkout.md)
- [Modules of the API in groups, its tests next to src](2026-12-24-module-groups.md)
- [What the storefront checks itself and what CI will add](2026-12-24-storefront-checks.md)
- [Both front ends are built from features](2026-12-26-front-end-structure.md)
- [One server for the API and its database, behind nginx](2026-12-26-one-server.md)
- [Telegraf, through nestjs-telegraf, runs the Telegram bot](2026-12-26-telegram-bot.md)
- [The shop lives on subdomains of serlisovyk.dev](2026-12-26-domain-and-addresses.md)
- [The logo is one letter, not the two of the design](2026-12-27-single-letter-logo.md)
- [The storefront sends security headers, without a policy for scripts](2026-12-27-security-headers.md)
- [The first screen lets a visitor pick a color, not turn slides](2026-12-27-color-scene.md)
- [Terraform describes Cloudflare, its state lies in R2](2026-12-27-terraform.md)
- [A guest looks around the admin panel without an account](2026-12-28-guest-view.md)
- [The journal of the staff is written by the services](2026-12-29-staff-journal.md)
- [Requests of the two forms share one set of statuses](2026-12-29-requests.md)
- [The server is rented at s-host, in the Netherlands](2026-12-30-server-at-s-host.md)
- [A vulnerable package deep in the tree is raised by an override](2026-12-31-dependency-overrides.md)
- [The admin panel is hosted on Vercel](2026-12-31-admin-on-vercel.md)
- [The text of an article is drawn by one component of `@swoosh/ui`](2026-12-31-article-text-in-ui.md)
- [A sale counts kept orders, and its day starts at midnight UTC](2027-01-01-kept-orders-and-days.md)
- [The charts of the admin panel are drawn by Recharts](2027-01-01-recharts-for-charts.md)
- [Ansible sets up the server](2027-01-01-ansible.md)
- [A script on the server copies the database to R2 every night](2027-01-01-database-copies.md)
- [A push of `main` deploys the API](2027-01-01-automatic-deploy.md)
