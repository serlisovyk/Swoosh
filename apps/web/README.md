# @swoosh/web

The storefront of Swoosh Store: Next with the App Router and the React Compiler, styled with CSS
Modules. It reads the API with Apollo Client. It has the home page with its collections, the pages
of the catalog and of a product with its reviews, which a buyer writes with photos, the cart with
promo codes, the checkout with pickup from a shop or a courier and payment on receipt, the page of a
placed order, the favorites, sign-in and registration, the account with the profile, the delivery
address and the password, the history of orders and the page of an order, about the shop, delivery
and payment, the privacy policy, the contacts with a form, the form of a custom order, the
newsletter form in the footer, a 404 page and the screens of an error. The links of the letters open
the pages of a new password, of the confirmation of an email and of an order.

## Environment

Create `.env` next to `.env.example`, which describes every variable. For development:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4100

NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA

API_URL=http://localhost:4100

WEB_SERVER_SECRET=<the same string as WEB_SERVER_SECRET of the API>
```

All four are required: without one, `dev`, `build`, `start` and `typecheck` stop and name it. The
two `NEXT_PUBLIC_` variables are written into the build. The key above is the test key of
Cloudflare, which always passes; the API then needs its test secret. With another secret than the
API has, the site works, but the API counts its calls in the limit of one address.

No API has to run for `build`, `typecheck` and `test`. A page built without it reads its data at the
first request.

## Commands

Run them here. The app loads the compiled `@swoosh/shared`; from the root,
`pnpm dev --filter=@swoosh/web --filter=@swoosh/shared`, `pnpm build` and `pnpm test` compile it
first.

- `pnpm dev` starts the development server on http://localhost:3100.
- `pnpm build` builds the app, and `pnpm start` serves that build on the same port.
- `pnpm typecheck` and `pnpm test` check the package.
- `pnpm codegen` writes `src/shared/graphql/generated.ts` from the `.graphql` files and
  [the schema of the API](../api/schema.graphql); no API has to run. `pnpm codegen:watch` writes it
  again after each change.

From the root, `dev`, `build`, `typecheck` and `test` run the generator themselves; run here, they
do not. A change of the API reaches the types after `pnpm schema:write` in `apps/api`.

Next would write an `AGENTS.md` of its own; `next.config.ts` turns that off, because the
instructions live in the root. The empty icon in `layout.tsx` keeps the browser from asking for a
missing `/favicon.ico`.

A taken port is an error: the server does not move to another one.
