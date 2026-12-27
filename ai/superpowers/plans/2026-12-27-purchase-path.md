# The way of a purchase in the browser tests (MY-913)

The decisions of the author are in the task. No spec: a buyer gets nothing new, and the only new
input of the API is an optional variable for whoever runs it.

## Choices

- **Stripe:** `STRIPE_API_URL`, an optional http or https address. The SDK gets it as its `host`,
  `port` and `protocol`. Without it nothing changes.
- **Stand-in:** `apps/web/e2e/support/stripe-stand-in.ts`, a `node:http` server that Node runs
  without a build, one more `webServer` of Playwright on port 4120. It creates, shows and expires a
  session and lists no refunds, which the API asks for after every payment. Its page has "Pay",
  which sends the signed event to the API before it leads to `success_url`, and "Go back".
- **Signature:** `node:crypto`, because `stripe` is a package of the API only.
- **Limits:** the test API counts one proxy, and each test of a purchase sends its own address in
  `x-forwarded-for`. The API reflects any requested header, so CORS does not change.
- **Stock:** the sizes that the demo data stocks well hold a run of both devices: a product for the
  guest, one for the buyer and one for the payments online.

## Order

1. API: the variable, its unit tests, `.env.example`, `jest.setup.ts`, README, the Stripe decision.
2. The stand-in and the settings of Playwright.
3. A guest and a buyer: `purchase.e2e.spec.ts`, axe on the cart, the checkout and an order.
4. Payment online and going back: `online-payment.e2e.spec.ts`.
5. Docs: README of the site, testing rules, the map.

## Check

Checks of `AGENTS.md`; `pnpm test:e2e` once in full and twice without Lighthouse; a run with the
sending of an order broken, to see it fail.
