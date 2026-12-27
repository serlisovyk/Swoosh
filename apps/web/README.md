# @swoosh/web

The storefront of Swoosh Store: Next with the App Router and the React Compiler, styled with CSS
Modules. It reads the API with Apollo Client. It has the home page with its collections, banners and
latest articles, the pages of the catalog and of a product with its reviews, which a buyer writes
with photos, the cart with promo codes, the checkout with pickup from a shop or a courier and
payment online or on receipt, the page of a placed order, the favorites, sign-in and registration,
the account with the profile, the delivery address, the password and the deletion of the account,
the history of orders and the page of an order, about the shop, delivery and payment, the privacy
policy, the contacts with a form, the form of a custom order, the newsletter form in the footer, the
blog with its articles, a 404 page and the screens of an error. Search engines and link previews get
the metadata of each open page, data of schema.org, `/sitemap.xml`, `/robots.txt` and `/llms.txt`.
The links of the letters open the pages of a new password, of the confirmation of an email and of an
order.

## Pictures

`season-hit.webp`, `high-tops.webp` and `running.webp` of `public/home/` are temporary. They and
`link-preview.jpg`, the picture in the preview of a link, are made of photos of
[Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html), licensed
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- Images: Amazon.com.
- Dataset: Matthieu Guillaumin, Thomas Dideriksen, Kenan Deng and Himanshu Arora (Amazon.com),
  Jasmine Collins and Jitendra Malik (UC Berkeley).

Changes: the background is removed, the shoes are turned and the pictures are converted to WebP and
JPEG.

## Environment

Create `.env` next to `.env.example`, which describes every variable. For development:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4100

NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA

API_URL=http://localhost:4100

WEB_SERVER_SECRET=<the same string as WEB_SERVER_SECRET of the API>

WEB_URL=http://localhost:3100
```

All five are required: without one, `dev`, `build`, `start` and `typecheck` stop and name it. The
two `NEXT_PUBLIC_` variables and `WEB_URL`, the address of the site itself, are written into the
build. The key above is the test key of Cloudflare, which always passes; the API then needs its test
secret. With another secret than the API has, the site works, but the API counts its calls in the
limit of one address.

No API has to run for `build`, `typecheck` and `test`. A page built without it reads its data at the
first request.

## Hosting

The storefront is at https://swoosh.serlisovyk.dev, on Vercel, which builds it anew after a push of
`main` that changes the app or a package it uses. The server of the API is planned (MY-949); until
then the pages open without data. `vercel.json` keeps the functions in Frankfurt, near that server,
and turns off the builds of other branches: at an address of `vercel.app` the API refuses the
browser, and nobody can sign in. The rest is in the settings of the project there:

- Root Directory `apps/web`, Node.js 24.x. With another version the install stops.
- The five variables above. `WEB_URL` is `https://swoosh.serlisovyk.dev`, and `WEB_SERVER_SECRET`
  has to be the same on the server of the API.
- `ENABLE_EXPERIMENTAL_COREPACK=1`: Vercel then takes pnpm in the version of the root
  `package.json`, not by the format of the lockfile.

A changed variable or setting works from the next deployment on. The API and the storefront are
updated apart, so a change of the schema that breaks the published storefront goes out in two steps.

## Browser tests

Playwright walks through the shop in Chromium, on a desktop and on a phone:

- the home page, the search, a filter, a product and its size;
- the order of a guest, picked up in a shop and paid on receipt;
- the order of a signed-in buyer with a promo code and a courier, then its page in the account;
- an online payment, made at once and made after going back from it.

axe checks the home page, the found products, the product page, the cart, the checkout and the page
of an order. Then Lighthouse opens the home page, the catalog and a product page three times each,
as a phone. Accessibility and search below the thresholds of `e2e/lighthouserc.json` fail the run;
speed below it only warns. All of it lies in `e2e/`. Once, download the browser; then, with Docker
running, start the containers and the tests from the root:

```bash
pnpm --filter @swoosh/web exec playwright install chromium
pnpm --filter @swoosh/api db:up
pnpm test:e2e
```

No `.env` is needed: the settings are in `e2e/playwright.config.ts`. The command builds the API and
the storefront and starts them on ports 4110 and 3110. A server of the tests stands in for Stripe on
port 4120: no account and no key of Stripe is needed. All three ports have to be free. The API gets
the database `swoosh_e2e` of the test container, made anew each time, and the test buckets of the
storage. The test keys of the captcha still load from Cloudflare, so the run needs the network.
Afterwards `apps/web/.next` holds the build of the tests: build again before `pnpm start`.

`pnpm test:e2e --project=lighthouse` runs Lighthouse alone. Its reports, one HTML file for a run of
a page, are in `apps/web/test-results/lighthouse`; CI keeps them with each run as the artifact
`lighthouse`.

A failed run leaves a report with screenshots and traces:
`pnpm --filter @swoosh/web exec playwright show-report`.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/web --filter=@swoosh/shared`, `pnpm build` and `pnpm test` compile it
first.

- `pnpm dev` starts the development server on http://localhost:3100.
- `pnpm build` builds the app, and `pnpm start` serves that build on the same port.
- `pnpm typecheck` and `pnpm test` check the package.
- `pnpm size` compares the JavaScript and the CSS of the build, gzipped, with the limits of
  `.size-limit.json`; run `pnpm build` first. Turborepo adds a cached build to the files that are
  there, so after a change of the branch or `pnpm test:e2e` delete `.next` before the build.
- `pnpm codegen` writes `src/shared/graphql/generated.ts` from the `.graphql` files and
  [the schema of the API](../api/schema.graphql); no API has to run. `pnpm codegen:watch` writes it
  again after each change.

From the root, `dev`, `build`, `typecheck` and `test` run the generator themselves; run here, they
do not. A change of the API reaches the types after `pnpm schema:write` in `apps/api`.

Next would write an `AGENTS.md` of its own; `next.config.ts` turns that off, because the
instructions live in the root.

A taken port is an error: the server does not move to another one.
