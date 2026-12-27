# Online payment on the page of Stripe Checkout

Date: 2026-12-24 · Status: accepted

## Context

An order with `ONLINE` payment needs a way to take the money. The shop is a portfolio project: no
real money may move, and card data must never reach it.

## Decision

- Stripe Checkout, the page that Stripe hosts, through the library `stripe`. The API makes a session
  and answers its address.
- The shop learns about money from Stripe only, by its signed notifications and by asking it on a
  schedule, never from the redirect of the browser.
- Test mode only: the API does not start with a key of the live mode.
- Refunds are of the whole total, by an administrator. Money that an order does not take is returned
  by itself.

Rejected:

- A form of the shop with Stripe Elements: a screen that the design does not have, and more to get
  wrong for the same result.
- Payment Links: one link can not carry the total of one order.
- Real money: nothing is sold here.

## Consequences

- The page looks like Stripe, not like the shop.
- In development the notifications reach the API through `stripe listen`.
- The browser tests reach no Stripe and hold no keys: `STRIPE_API_URL` leads the API to a server of
  our own that stands in for it.
- Another payment service means a new module in place of `modules/sales/payments`, and a new record.
