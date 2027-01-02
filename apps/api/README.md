# @swoosh/api

👟 The GraphQL API of Swoosh Store, built with NestJS, PostgreSQL and Drizzle.

It serves the storefront and already has the operations for the admin panel, which so far has only a
sign-in: the catalog, carts, orders with online payment, accounts, reviews, the blog, the forms of
the site. A feature is a Nest module with its resolver, service and repository; what features share
lies in `src/common` and `src/shared`.

## ✨ Features

- Accounts: registration, sessions in a cookie, email confirmation, password reset, a change of the
  email, a deletion; the roles of a customer, a manager and an administrator, and invitations of the
  staff by a letter
- A catalog with categories, colors, sizes and stock, search, filters and similar products
- Reviews with photos, checked by the staff before they are published; a list of all of them, open
  to anyone, with the text, the name and the photos of the published ones only
- Favorites, and carts of guests and buyers
- Promo codes: a percent or an amount, an end date, a minimum sum, a limit of uses; a list of them
  without the codes, open to anyone
- Orders of guests and buyers, pickup and a courier, statuses and history; a list of them without
  the data of buyers, open to anyone
- The phone, the email, the pickup shops and the price of a courier, which the administrator changes
- The titles and descriptions of eight pages of the site, which the administrator changes too
- Online payment through Stripe Checkout, refunds, checks of payments and refunds without a
  notification
- Articles of the blog, written and published in one request and changed by the version that was
  read; any of them, drafts too, is open to anyone with its text
- Contact requests, individual orders and newsletter subscriptions, the addresses also as a CSV file
- A buyer with all their orders and what they cost together, for the administrator
- Pictures uploaded straight to S3, with sizes in WebP
- Letters, messages of a Telegram bot and cleanups as background jobs
- Limits of calls, a captcha on registration, sign-in and checkout, one format of errors

## 🧰 Tech Stack

- Node.js 24, TypeScript, ES modules
- NestJS 12 on Express, Apollo Server, class-validator
- PostgreSQL 18, Drizzle, pg-boss
- argon2, helmet, @nestjs/throttler, Cloudflare Turnstile
- AWS SDK for S3, sharp
- Stripe, Resend, React Email, Telegraf
- Jest, SWC, Docker

## 🏁 Quick Start

After `pnpm install` in the root, create `.env` with the values of Environment Variables below. To
start without accounts of your own, leave out the lines of Stripe and Telegram and make up a
`RESEND_API_KEY`. Then run here:

```bash
pnpm db:up
pnpm db:migrate
pnpm --filter @swoosh/shared build
pnpm dev
```

The API answers at <http://localhost:4100>. A taken port is an error: the app does not move to
another one. On Windows a program that listens on one address only, such as `127.0.0.1`, does not
count as taking it, so both start.

## 📁 Project Structure

```text
src/
  common/        what Nest creates and features share: config, database, errors, jobs, email...
  shared/        code without the container of Nest
  modules/
    identity/    accounts, sessions, users, invitations of the staff, the deletion of an account
    catalog/     categories, products, reviews, favorites
    sales/       carts, promo codes, delivery, orders, payments, buyers
    forms/       contact requests, individual orders, the newsletter
    platform/    uploads, photos, the data of the shop, the version and the state of the server
    blog/        articles
    bot/         the answers of the Telegram bot
  scripts/       commands run by hand
tests/
  unit/          tests without a database
  integration/   tests with the database and the storage
  support/       what the tests share
drizzle/         SQL migrations
schema.graphql   the GraphQL schema, written by `pnpm schema:write`
```

## ⚙️ Environment Variables

Create `.env` next to `.env.example`, which describes every variable. For development:

```dotenv
NODE_ENV=development
PORT=4100

DATABASE_URL=postgresql://swoosh:swoosh@127.0.0.1:5433/swoosh

WEB_URL=http://localhost:3100
ADMIN_URL=http://localhost:5200

LOG_LEVEL=log

TRUST_PROXY=0

WEB_SERVER_SECRET=<a long random string>

TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA

MANAGER_EMAIL=delivered+manager@resend.dev

S3_ENDPOINT=http://127.0.0.1:8334
S3_REGION=us-east-1
S3_BUCKET=swoosh
S3_PRIVATE_BUCKET=swoosh-private
S3_ACCESS_KEY_ID=swoosh
S3_SECRET_ACCESS_KEY=swoosh-secret
S3_PUBLIC_URL=http://127.0.0.1:8334/swoosh

RESEND_API_KEY=<API key of Resend>
EMAIL_FROM=Swoosh Store <orders@<a domain verified in Resend>>

STRIPE_SECRET_KEY=<secret key of the test mode>
STRIPE_WEBHOOK_SECRET=<signing secret of the webhook>

TELEGRAM_BOT_TOKEN=<token of the bot>
TELEGRAM_CHAT_ID=<id of the chat>
```

`TURNSTILE_SECRET_KEY` above is Cloudflare's public
[test key](https://developers.cloudflare.com/turnstile/troubleshooting/testing/), which accepts
every token of a test widget.

Behind a reverse proxy set `TRUST_PROXY` to the number of proxies, for example `1`. Without it the
limits count the address of the connection, which is then the one of the proxy.

The server of the storefront calls for all its visitors from one address. Give it and the API the
same `WEB_SERVER_SECRET`, and its calls are not counted by the general limit, see
[the design](../../ai/superpowers/specs/2026-12-22-graphql-errors-design.md#limits). Without the
variable every caller is counted.

`RESEND_API_KEY` and `EMAIL_FROM` are filled from your own account: see [Emails](#-emails).

`MANAGER_EMAIL` is the one address that gets the letters about requests from the contact form and
about individual orders.

The two variables of Stripe are filled from your own account: see [Payments](#-payments). Outside
production leave both lines out to run without online payment. `STRIPE_API_URL` sends the calls to
another address than the one of Stripe, as the browser tests of the storefront do with their
stand-in.

The two variables of Telegram are filled from your own bot: see [Telegram bot](#-telegram-bot).
Leave both lines out, also in production, to have its messages in the log only.

`S3_ENDPOINT` is left out for AWS S3, `WEB_SERVER_SECRET` and `STRIPE_API_URL` may be left out.
Every other variable is required. With a missing or wrong one the app does not start and lists each
by name, without its value.

Of an address only the origin is used. A browser lets only pages from `WEB_URL` and `ADMIN_URL` read
the answers, and the letter of an invitation of the staff leads to `ADMIN_URL`. The tests have their
own values in `jest.setup.ts` and do not read `.env`.

## 🐘 Database

PostgreSQL 18 runs in Docker from `deploy/dev/docker-compose.dev.yml`, on port 5433 of this
computer. Its data stays in a volume between runs. With `.env` in place, run here:

```bash
pnpm db:up        # starts the databases and the file storage, waits until they are ready
pnpm db:migrate   # applies the migrations that are not applied yet
```

`pnpm db:down` stops them and keeps the data. The app starts without the database: its queries and
adding a background job fail until the database is there.

Background jobs live in the schema `pgboss` of the same database. The app creates and updates it at
start, so its database user needs the right to create a schema.

`pnpm test` needs no database. `pnpm test:integration` uses a second one, on port 5434, which
`pnpm db:up` starts too. It is kept in memory: a restart empties it.

After a change of a table, `pnpm db:generate --name=<what-changes>` writes its SQL to `drizzle/`;
read it and commit it. For SQL written by hand add `--custom`.

## 🪣 Files

The browser sends a file straight to an S3 storage; the API only signs the link and checks what
arrived. In development the storage is [SeaweedFS](https://github.com/seaweedfs/seaweedfs) on port
8334, started by `pnpm db:up`. `deploy/dev/docker-compose.dev.yml` gives it the buckets `swoosh` and
`swoosh-private`, two more for the tests, and CORS for `http://localhost:3100`,
`http://localhost:5200` and `http://localhost:5210`, the panel of the browser tests: other addresses
of the front ends go to `-s3.allowedOrigins` there. The keys above and public reading of `files/` in
`swoosh` are in `deploy/dev/seaweedfs.dev.json`. Nothing of `swoosh-private` is public: the API
gives signed links to it.

In production the bucket of `S3_BUCKET` needs the following. On Cloudflare R2 Terraform sets it, see
[deploy](../../deploy/README.md#-terraform); on AWS S3 it is set by hand.

- CORS: the origins of `WEB_URL` and `ADMIN_URL`, the methods `GET` and `PUT`, the header
  `Content-Type`.
- Public reading. On R2 a custom domain opens the whole bucket. On AWS a bucket policy allows
  `s3:GetObject` for `files/*` to anyone, with "Block public access" off for policies.
  `S3_PUBLIC_URL` is the address the files then have.
- A lifecycle rule that removes objects under `uploads/` after a day.

The bucket of `S3_PRIVATE_BUCKET` gets the same CORS and lifecycle rules and no public reading of
any kind: no bucket policy, no custom domain, no `r2.dev` address. The access key needs the same
rights on it.

On AWS the access key also needs `s3:ListBucket` on the bucket: without it a missing object answers
403 instead of 404.

## 📧 Emails

Letters leave as background jobs through [Resend](https://resend.com), to their real recipients also
in development. `RESEND_API_KEY` is a key with the right to send, `EMAIL_FROM` an address of a
domain verified there.

To write to nobody, sign up in the local shop with a test address of Resend,
`delivered+<any name>@resend.dev`: the letter with its link is in the dashboard of Resend, under
Emails. Resend refuses addresses of `example.com`, which the demo accounts have.

The log of a refused letter has only the kind of the refusal; the reason is in the dashboard. The
letter is tried again for about 15 hours.

Without an account of Resend any made-up key lets the API start, and only the letters fail.

## 🤖 Telegram Bot

A bot writes to one chat about the events of the shop: a registration, an order, its payment and
refund, a question, an individual order and a review
([spec](../../ai/superpowers/specs/2026-12-26-telegram-design.md)). Its messages leave as background
jobs. It also answers commands, only in that chat:

- `/today`: orders, their total and registrations of today, by UTC, without the cancelled orders and
  those whose money is returned;
- `/pending`: reviews and individual orders that wait;
- `/help` or `/start`: the list of commands.

To set it up:

1. In Telegram write `/newbot` to [@BotFather](https://t.me/BotFather) and follow it. Put the token
   that it gives into `TELEGRAM_BOT_TOKEN`: whoever has it controls the bot.
2. Open the chat with your new bot and send it `/start`. For a group, add the bot to it and send
   `/start` there.
3. Open `https://api.telegram.org/bot<token>/getUpdates` and put `message.chat.id` of the answer
   into `TELEGRAM_CHAT_ID`. The id of a group starts with a minus. This works only while no API with
   this token runs: the API takes these updates itself.
4. Restart the API.

Use a separate bot for development. Telegram gives the commands of one token to one program: while
two APIs run with it, such as yours and the one on a server, one of them gets `409: Conflict` and
tries again every minute.

Without the two variables each message is only written to the log. The log of a failed message has
the answer of Telegram, such as `401: Unauthorized` for a wrong token.

## 💳 Payments

An `ONLINE` order is paid on the page of
[Stripe Checkout](https://docs.stripe.com/payments/checkout), in test mode only: no real money
moves. What a client gets is in the
[spec](../../ai/superpowers/specs/2026-12-24-payments-design.md).

1. Put the secret key of the test mode of your account into `STRIPE_SECRET_KEY`.
2. Run the command below next to the API. It passes the notifications of Stripe to your machine and
   prints a signing secret: put it into `STRIPE_WEBHOOK_SECRET` and restart the API.
3. Pay with a [test card](https://docs.stripe.com/testing) of Stripe.

```sh
stripe listen --events checkout.session.completed,checkout.session.expired,refund.created,refund.updated,refund.failed --forward-to localhost:4100/payments/stripe/webhook
```

In production the same five events go to `POST /payments/stripe/webhook`.

Every 5 minutes the API asks Stripe about the payments that have no notification yet, so without
`stripe listen` a paid order becomes `PAID` some minutes later. The same job cancels an `ONLINE`
order that was not paid in 2 hours.

A second job, every 5 minutes too, asks about the orders that have been `REFUNDING` for 5 minutes
and makes them `REFUNDED` or `REFUND_FAILED` when Stripe has the outcome. It only reads, it never
makes a refund: see
[the check of refunds](../../ai/superpowers/specs/2026-12-27-refund-checks-design.md).

Without the two keys both jobs do nothing.

## 👤 Administrator

With the migrations applied and the project built by `pnpm build` in the root, run the command here
with the email and the password of the first administrator in the environment. In a POSIX shell:

```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=<password> pnpm admin:create
```

In PowerShell set `$env:ADMIN_EMAIL` and `$env:ADMIN_PASSWORD` first. The password has from 6 to 128
characters and is stored only as an argon2 hash. The command also reads `.env`. When an
administrator exists, it changes nothing.

## 👟 Demo Data

`src/scripts/demo-data` is temporary: it fills the local shop, and once
[the one on the server](../../deploy/README.md#demo-products), and is deleted after that. Its photos
are not kept in git ([where they come from](src/scripts/demo-data/data/ATTRIBUTION.md)): the command
downloads them to the temporary folder of the system.

After `pnpm build` in the root, with the database and the storage up and the migrations applied, run
here with the password of the demo accounts in the environment. In a POSIX shell:

```bash
DEMO_PASSWORD=<password> pnpm demo:create
```

In PowerShell set `$env:DEMO_PASSWORD` first. The password has from 6 to 128 characters and is for
`demo-admin@example.com` and `demo-customer@example.com`; once both exist, it is not needed. The
command reads `.env`, runs only against a local database and storage unless `DEMO_ADMIN_EMAIL` is
set, and a next run creates only what is missing. It can be stopped and run again, but a record that
was left without its photos stays so: delete it in the admin panel first.

`DEMO_ADMIN_EMAIL` is the email of an administrator who exists: with it the command fills a remote
shop too. That administrator moderates the reviews and completes the orders, and
`demo-admin@example.com` is not created.

The browser tests of the storefront put a few products of their own into an empty database with the
same code, from `src/scripts/test-data`; that folder stays when the demo data is deleted.

## 🐳 Docker

The `Dockerfile` here packs the API with its production packages, the migrations and the command of
the first administrator. Build it in the root of the repository:

```bash
docker build -f apps/api/Dockerfile -t swoosh-api .
```

The image holds no settings and sets only `NODE_ENV=production`. To try it on this computer, create
`.env.docker` in the root, which git ignores:

- every variable of `.env` but `NODE_ENV`;
- `DATABASE_URL=postgresql://swoosh:swoosh@postgres:5432/swoosh`: the address of the database of
  `pnpm db:up` inside its Docker network;
- the variables of Stripe, which production requires.

With made-up values of Resend and Stripe the API starts, but sends no letters and takes no payments.

```bash
docker run --rm --network swoosh_default --env-file .env.docker swoosh-api node node_modules/drizzle-kit/bin.js migrate
docker run --rm --network swoosh_default --env-file .env.docker --stop-timeout 40 -p 127.0.0.1:4100:4100 swoosh-api
```

The first command applies the migrations and ends with an error code when one fails, the second
starts the API. The first administrator is created like the migrations, by
`node dist/scripts/create-admin.js` with `-e ADMIN_EMAIL=... -e ADMIN_PASSWORD=...`. Files can not
be uploaded here: the container and the browser reach the local storage by different addresses.

A stopped API gives its running jobs up to 30 seconds to finish. Docker waits less by default and
then kills the container, hence `--stop-timeout`. While the database does not answer, a stop can
take longer than that.

## 🚀 Scripts

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/api...`, `pnpm build` and `pnpm test` compile it first.

- `pnpm dev` starts the app and restarts it after each change, also of the compiled
  `@swoosh/shared`.
- `pnpm build` compiles to `dist` without checking types; `pnpm start` runs the result.
- `pnpm typecheck`, `pnpm test` and `pnpm test:integration` check the app.
- `pnpm schema:write` writes `schema.graphql`, from which the front ends generate their types. It
  needs neither `.env` nor a database. Run it after a change of the GraphQL schema and after a merge
  conflict in the file; `pnpm test` fails while the file is out of date. It needs the compiled
  `@swoosh/shared`, so on a fresh clone run `pnpm build` in the root first.

## 🔌 API Endpoints

Everything of the shop is one GraphQL endpoint; [`schema.graphql`](schema.graphql) describes every
operation and field.

```text
POST /graphql                   the GraphQL API
GET  /                          a greeting with the version
GET  /health                    200 while the database answers, 503 when it does not
POST /payments/stripe/webhook   notifications of Stripe
```

Outside production, open <http://localhost:4100/graphql> for GraphiQL, which loads its scripts from
`unpkg.com`. The first query to try:

```graphql
{
  system {
    version
    isDatabaseAvailable
  }
}
```

`GET /` and `GET /health` need no sign-in and have no limit of calls; hosting checks the server with
the second.

## ❌ Error Format

Every GraphQL error has one shape:

```json
{
  "errors": [
    {
      "message": "Validation failed",
      "locations": [{ "line": 2, "column": 3 }],
      "path": ["createContactRequest"],
      "extensions": {
        "code": "VALIDATION_FAILED",
        "fields": { "name": "TOO_LONG", "email": "INVALID" }
      }
    }
  ]
}
```

A client reads `code`; `message` is for a developer. `fields` comes only with `VALIDATION_FAILED`,
`retryAfter` with `TOO_MANY_REQUESTS`. All codes, the limits and the captcha are in the
[design of errors](../../ai/superpowers/specs/2026-12-22-graphql-errors-design.md).

## 📝 Logs

Every answer has a number in `X-Request-Id`, and every line of that request carries it as
`requestId`. A client may send its own number if it is a UUID. Each request gives one line: method,
path without the query, status and time, never headers or bodies.

In development the lines are colored text, otherwise JSON. `LOG_LEVEL` leaves out the lines below
it; `silent` writes none. Passwords, tokens and cookies are censored by key in logged objects.

## 🧱 Architecture Notes

- The schema is built from the classes of Nest and committed. A unit test fails while the file is
  out of date, and the front ends generate their types from it.
- Every operation needs a sign-in unless it is marked `@Public()` or `@OptionalUser()`.
- Letters, messages, sizes of photos and refunds are jobs of pg-boss in the same database: a failed
  one is tried again.
- The tests of the database run against a second PostgreSQL that lives in memory.

How each part behaves, errors and edge cases included, is in its design:

| Part     | Designs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accounts | [accounts and access](../../ai/superpowers/specs/2026-12-23-auth-design.md), [profile and users](../../ai/superpowers/specs/2026-12-23-profile-design.md), [email confirmation](../../ai/superpowers/specs/2026-12-23-email-confirmation-design.md), [password reset](../../ai/superpowers/specs/2026-12-23-password-reset-design.md), [change of the email](../../ai/superpowers/specs/2026-12-24-email-change-design.md), [deletion](../../ai/superpowers/specs/2026-12-24-account-deletion-design.md), [invitations of the staff](../../ai/superpowers/specs/2026-12-31-staff-invitations-design.md), [section of the staff](../../ai/superpowers/specs/2026-12-31-staff-section-design.md) |
| Catalog  | [categories](../../ai/superpowers/specs/2026-12-23-categories-design.md), [products](../../ai/superpowers/specs/2026-12-23-products-design.md), [their search for the panel](../../ai/superpowers/specs/2026-12-29-admin-products-search-design.md), [catalog](../../ai/superpowers/specs/2026-12-23-catalog-design.md), [photos](../../ai/superpowers/specs/2026-12-23-product-photos-design.md), [favorites](../../ai/superpowers/specs/2026-12-23-favorites-design.md)                                                                                                                                                                                                                      |
| Reviews  | [reviews](../../ai/superpowers/specs/2026-12-24-reviews-design.md), [photos](../../ai/superpowers/specs/2026-12-24-review-photos-design.md), [ratings](../../ai/superpowers/specs/2026-12-24-ratings-design.md), [reviews for a guest](../../ai/superpowers/specs/2026-12-28-guest-reviews-design.md)                                                                                                                                                                                                                                                                                                                                                                                          |
| Sales    | [cart](../../ai/superpowers/specs/2026-12-23-cart-design.md), [promo codes](../../ai/superpowers/specs/2026-12-23-promo-codes-design.md), [them in the panel](../../ai/superpowers/specs/2026-12-31-admin-promo-codes-design.md), [delivery](../../ai/superpowers/specs/2026-12-23-delivery-design.md), [data of the shop](../../ai/superpowers/specs/2026-12-31-shop-data-design.md), [orders](../../ai/superpowers/specs/2026-12-24-orders-design.md), [order statuses](../../ai/superpowers/specs/2026-12-24-order-statuses-design.md), [payments](../../ai/superpowers/specs/2026-12-24-payments-design.md)                                                                                |
| Forms    | [contact requests](../../ai/superpowers/specs/2026-12-23-contact-requests-design.md), [individual orders](../../ai/superpowers/specs/2026-12-23-individual-orders-design.md), [newsletter](../../ai/superpowers/specs/2026-12-23-newsletter-design.md)                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Other    | [blog](../../ai/superpowers/specs/2026-12-23-blog-design.md), [uploads](../../ai/superpowers/specs/2026-12-23-uploads-design.md), [emails](../../ai/superpowers/specs/2026-12-23-emails-design.md), [Telegram bot](../../ai/superpowers/specs/2026-12-26-telegram-design.md), [notifications of the staff](../../ai/superpowers/specs/2026-12-29-staff-notifications-design.md), [search of the panel](../../ai/superpowers/specs/2026-12-30-global-search-design.md), [titles of the pages](../../ai/superpowers/specs/2027-01-01-page-titles-design.md), [numbers of the home page](../../ai/superpowers/specs/2027-01-01-statistics-design.md)                                              |
