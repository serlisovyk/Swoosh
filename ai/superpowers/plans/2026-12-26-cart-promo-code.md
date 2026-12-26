# Promo code in the cart

MY-908. Spec: [storefront cart](../specs/2026-12-26-storefront-cart-design.md), section "Promo
code". Everything is in `features/cart`; the server counts all sums.

## How the data moves

- `CartFields` gets `promoCode { code discount problem }`.
- Applying and removing go through the queue of `changeCart`, so a late answer of an older change
  cannot bring an old cart back.
- `changeCart` itself does not change: it writes nothing when `send` gives nothing. The `send` of
  applying catches its own refusal, keeps it and gives nothing, so the queue shows no toast and the
  hook returns the failure to the form. A failed removal is a toast, as other changes.
- A quantity that still waits its 400 ms is queued after the code. The code is then checked against
  the old number, the next answer brings the cart with both. The input keeps the chosen number.

## Parts

- `queries/`: `useApplyPromoCodeMutation`, `useRemovePromoCodeMutation`.
- `validation/promo-code-form/`: empty and too long are refused before sending.
- `constants/`: texts of the reasons by `PromoCodeProblem`, used under the field and for a code that
  stays in the cart.
- `components/`: `PromoCodeForm` (`useForm`), `CartPromoCode` (the code and "Remove"); the summary
  shows one of them and the line of the discount.

## Check

Specs of the two components first, through `CartContent`; `pnpm verify`; the built app on port 3208.
