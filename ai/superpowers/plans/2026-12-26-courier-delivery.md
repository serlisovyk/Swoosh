# Courier delivery at the checkout: plan

MY-910. Spec: [storefront checkout](../specs/2026-12-26-storefront-checkout-design.md).

## Order of work

1. `packages/forms`: `content` may be a function of the values; an option of a radio field may hold
   one field, shown under it by `RadioGroup`, which already hides it while the option is not chosen.
   Tests, story. No `visibleWhen` of a group: the address fields are flat items of the contacts.
2. `features/account`: `ADDRESS_FIELDS` typed so that the checkout can rename its names to
   `address.*`; `useMyAddressQuery(isLoggedIn)`; export it, `useUpdateAddressMutation` and
   `toAddressInput`.
3. `features/cart`: `CartSums` takes an optional `deliveryPrice`; `formatDeliveryPrice`.
4. `features/checkout`: the delivery field, the address, the sums, what is sent, the saving of the
   address, and `useDeliveryQuery`: the prices of the page, replaced by fresh ones after
   `expectedTotal: CHANGED`. Tests of the form and of the price.
5. Docs: README of the forms package, its spec.

## Checks

Tests per step, `pnpm verify` at the end, the built storefront on port 3210 against the running API.
