# Checkout of the storefront (MY-909)

Spec: [storefront checkout](../specs/2026-12-26-storefront-checkout-design.md). Code:
`features/checkout`; `features/cart` exports what the page shares.

## Order of work

1. `shared/forms` takes the consent checkbox of the registration with its check.
2. The text with "Try again" of the account, the cart and the favorites becomes one, `LoadFailure`.
3. The quantity of a cart line and the sums of the summary become components of their own.
4. A quantity that waits its delay can be saved at once (below).
5. `features/checkout`: the page of a placed order, then the form.
6. "Checkout" in the cart; docs.

## Waiting changes

Every change of the cart runs through the queue of `changeCart`, but a quantity first waits its
delay in `use-line-quantity`. The queue learns of the waiting ones and counts the unfinished ones.
`settleCartChanges` sends what waits, waits for the queue and says whether there was anything. The
form calls it before `createOrder`; after a yes it orders nothing and asks to send again, so no
order holds a quantity or a total that the buyer has not seen, also when the change was refused.

## The form

- `requestId`: state of the form component, so it lives as long as the filled form.
- Next keeps a left page in a hidden `Activity`. After success the form is unmounted, so the next
  visit starts with a new `requestId`; an empty cart redirects only while `/checkout` is open.
- The promo code is a form of its own, so the sign-in line and the promo code stand outside the
  order form, whose box is `display: contents` in one grid.

## Tests and check

Jest: the form of a guest and of a buyer and what it sends, field errors, refusals, the same
`requestId`, a waiting quantity, success, an empty cart, the page of the order, the cart button.
Then `pnpm verify` and the built pages on a port of their own.
