# @swoosh/web

👟 The storefront of Swoosh Store, built with Next.js, Apollo Client and CSS Modules.

**[▶ Open the shop](https://swoosh.serlisovyk.dev)**

The pages of the catalog and the blog are rendered on the server and cached; the cart, the
favorites, the account and every form talk to the [API](../api/README.md) from the browser. The
layout follows a Figma design almost one to one, from a phone to a wide screen.

## ✨ Features

- A home page where a color changes the first screen, with collections of products, banners and the
  latest articles
- A catalog with search, sorting, pages and filters kept in the address, so a link opens the same
  products
- A product page with photos, colors, sizes, a size guide, similar products and reviews, which a
  buyer writes with photos
- A cart with promo codes, and favorites
- Checkout with pickup from a shop or a courier, payment online or on receipt, and the page of the
  placed order
- An account with the profile, the delivery address, the password, its deletion and the history of
  orders
- Sign-in, registration, and the pages that the links of the letters open: a new password, the
  confirmation of an email, an order
- A blog, pages about the shop, delivery and payment, contacts, a custom order and privacy
- A 404 page and screens of an error
- Metadata of each open page, data of schema.org, `/sitemap.xml`, `/robots.txt` and `/llms.txt`

## 🧰 Tech Stack

- Next.js 16: App Router, Cache Components
- React 19 with the React Compiler, TypeScript
- Apollo Client, GraphQL Code Generator
- `@swoosh/ui` and `@swoosh/forms`, CSS Modules
- react-markdown, Cloudflare Turnstile
- Jest, Testing Library, Playwright, axe, Lighthouse
- Vercel

## 🏁 Quick Start

After `pnpm install` in the root, create `.env` with the values of Environment Variables below, then
run in the root:

```bash
pnpm dev --filter=@swoosh/web --filter=@swoosh/shared
```

The storefront opens at <http://localhost:3100>. It needs the [API](../api/README.md), and shows the
products that were added in the admin panel.

## 📁 Project Structure

```text
src/
  app/          routes, the root layout, icons, error screens, global styles; thin files
  features/     one folder for each part of the shop: home, catalog, product, cart, checkout...
  shared/
    apollo/     the clients of the server and of the browser
    components/ what several features show
    config/     routes, metadata, environment variables
    favorites/  the favorites of a visitor and of a buyer
    forms/      fields and messages of the forms
    graphql/    types of the requests, generated
    layout/     header, footer, menu, search
    session/    the signed-in user, the address to return to after sign-in
    ...         constants, hooks, styles, types, utils
  tests/        what the tests share
e2e/            browser tests and Lighthouse
public/         logo, icons, the picture of a link, pictures of pages, `llms.txt`
```

A feature holds its own `api`, `components`, `hooks`, `utils` and tests.

## ⚙️ Environment Variables

Create `.env` next to `.env.example`, which describes every variable. For development:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4100
API_URL=http://localhost:4100
WEB_URL=http://localhost:3100

WEB_SERVER_SECRET=<the same string as WEB_SERVER_SECRET of the API>

NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
```

All five are required: without one, `dev`, `build`, `start` and `typecheck` stop and name it. The
two `NEXT_PUBLIC_` variables and `WEB_URL`, the address of the site itself, are written into the
build. The key above is the test key of Cloudflare, which always passes; the API then needs its test
secret. With another secret than the API has, the site works, but the API counts its calls in the
limit of one address.

No API has to run for `build`, `typecheck` and `test`. A page built without it reads its data at the
first request.

## ☁️ Hosting

The storefront is at https://swoosh.serlisovyk.dev, on Vercel, which builds it anew after a push of
`main` that changes the app or a package it uses. `vercel.json` keeps the functions in Frankfurt,
near the server of the API, and turns off the builds of other branches: at an address of
`vercel.app` the API refuses the browser, and nobody can sign in. The rest is in the settings of the
project there:

- Root Directory `apps/web`, Node.js 24.x. With another version the install stops.
- The five variables above. `WEB_URL` is `https://swoosh.serlisovyk.dev`, and `WEB_SERVER_SECRET`
  has to be the same on the server of the API.
- `ENABLE_EXPERIMENTAL_COREPACK=1`: Vercel then takes pnpm in the version of the root
  `package.json`, not by the format of the lockfile.

A changed variable or setting works from the next deployment on. The API and the storefront are
updated apart, so a change of the schema that breaks the published storefront goes out in two steps.

## 🚀 Scripts

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/web --filter=@swoosh/shared`, `pnpm build` and `pnpm test` compile it
first.

- `pnpm dev` starts the development server on http://localhost:3100.
- `pnpm build` builds the app, and `pnpm start` serves that build on the same port.
- `pnpm typecheck` and `pnpm test` check the package.
- `pnpm size`, from the root, compares the builds of both front ends with the limits of
  [`.size-limit.json`](../../.size-limit.json); run `pnpm build` first. Turborepo adds a cached
  build to the files that are there, so after a change of the branch or `pnpm test:e2e` delete
  `.next` and `apps/admin/dist` before the build.
- `pnpm codegen` writes `src/shared/graphql/generated.ts` from the `.graphql` files and
  [the schema of the API](../api/schema.graphql); no API has to run. `pnpm codegen:watch` writes it
  again after each change.

From the root, `dev`, `build`, `typecheck` and `test` run the generator themselves; run here, they
do not. A change of the API reaches the types after `pnpm schema:write` in `apps/api`.

Next would write an `AGENTS.md` of its own; `next.config.ts` turns that off, because the
instructions live in the root.

A taken port is an error: the server does not move to another one.

## 🧪 Browser Tests

Playwright walks through the shop in Chromium, on a desktop and on a phone:

- the home page, the search, a filter, a product and its size;
- the order of a guest, picked up in a shop and paid on receipt;
- the order of a signed-in buyer with a promo code and a courier, then its page in the account;
- an online payment, made at once and made after going back from it.

Small tests beside these paths check what only a browser shows: the focus after a link, the footer
while a page reads its data, the copy of a photo that a phone takes.

An order placed on the storefront is also completed in the admin panel and its sheet checked as it
prints, a custom order request sent there is handled and deleted in it, and a waiting review is
published. Pairs are added to a product right in the list of products, and photos are added to a new
one, whose chosen main photo the storefront then shows first.

axe checks the home page, the found products, the product page, the cart, the checkout, the page of
an order and, in the panel, the list of orders, an order and its confirmation, the list of requests,
a request and its deletion, the reviews, a photo of one, the list of products and the photos of one.
Then Lighthouse opens the home page, the catalog and a product page three times each, as a phone.
Accessibility and search below the thresholds of `e2e/lighthouserc.json` fail the run; speed below
it only warns. All of it lies in `e2e/`. Once, download the browser; then, with Docker running,
start the containers and the tests from the root:

```bash
pnpm --filter @swoosh/web exec playwright install chromium
pnpm --filter @swoosh/api db:up
pnpm test:e2e
```

No `.env` is needed: the settings are in `e2e/playwright.config.ts`. The command builds the API, the
storefront and the admin panel and starts them on ports 4110, 3110 and 5210. A server of the tests
stands in for Stripe on port 4120: no account and no key of Stripe is needed. All four ports have to
be free. The API gets the database `swoosh_e2e` of the test container, made anew each time, and the
test buckets of the storage. The test keys of the captcha still load from Cloudflare, so the run
needs the network. Afterwards `apps/web/.next` holds the build of the tests: build again before
`pnpm start`.

`pnpm test:e2e --project=lighthouse` runs Lighthouse alone. Its reports, one HTML file for a run of
a page, are in `apps/web/test-results/lighthouse`; CI keeps them with each run as the artifact
`lighthouse`.

A failed run leaves a report with screenshots and traces:
`pnpm --filter @swoosh/web exec playwright show-report`.

## 🧱 Architecture Notes

- Public data is read in server components by small cached functions; personal data and every change
  go from the browser straight to the API, so its limits and its cookie see the visitor and not the
  server of the site.
- Closed pages are guarded in the app, not in a proxy: the layout of the account renders them only
  for a signed-in person.
- There is no state manager: Apollo Client holds the data of the API, the address holds the filters.
- A route in `app` only passes its parameters to a screen of a feature.

The reasons are in [`ai/decisions/`](../../ai/decisions/README.md).

## 📷 Pictures

`season-hit.webp`, `high-tops.webp` and `running.webp` of `public/home/` are temporary. They, the
pictures of `public/hero/` and `link-preview.jpg`, the picture in the preview of a link, are made of
photos of [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- Images: Amazon.com.
- Dataset: Matthieu Guillaumin, Thomas Dideriksen, Kenan Deng and Himanshu Arora (Amazon.com),
  Jasmine Collins and Jitendra Malik (UC Berkeley).

Changes: the background is removed, the shoes are turned and the pictures are converted to WebP and
JPEG.

The photos of the products in the shop, also seen in `assets/demo.gif`, come from the same set. The
shop resizes them and converts them to WebP; some may be cropped. The names and descriptions of the
products are invented and are not those of the photographed shoes.
