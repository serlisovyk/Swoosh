# Online payment in the storefront

MY-911. Spec: [the checkout](../specs/2026-12-26-storefront-checkout-design.md). The API is ready.

## Choices

- The checkout does not call `payOrder` itself: `router.replace` changes the history later, so a
  quick answer of Stripe would leave from the form. It marks the order in `sessionStorage`, and the
  page of the order, already in the history, takes the mark once and pays. A failure is then shown
  where the button is.
- The return pages only lead to the kept address; all states live on the order pages.

## Files

- `shared/utils/browser-storage`: `localStore` and `sessionStore` from one function; they do not
  throw.
- `features/orders`: `components/order-payment` with `pay-button`,
  `components/payment-return-screen`, `hooks/use-payment-wait`, `queries/use-pay-order-mutation`,
  `utils/` for the mark, the kept address, the state of the payment and the leave for another site.
- `features/checkout`: `ONLINE` in the choices, the mark, `status` and `paymentStatus` in the
  fragment of the placed order.
- `app/payment/success`, `app/payment/cancelled`: hidden from search engines.

## Order of work

1. The storage of the tab.
2. The payment on the three order pages: states, button, waiting.
3. The return pages.
4. The method in the checkout and the payment after it.
5. Docs: map and README of the site.

## Check

Jest for each step, the test first; `pnpm verify`; `payOrder` on a running API answers an address of
Stripe. The browser walk with test cards is left to the review.
