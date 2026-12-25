# Sales: order in the code (MY-939)

Move and describe, change no behavior. `schema.graphql` differs by descriptions only, no migration.

## The cart

`cart.service.ts` becomes four services. Method bodies and names stay.

| File                       | Class and methods                                                                                                  | Depends on                                                    | Called by                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- | --------------------------------- |
| `cart-join.service.ts`     | `CartJoinService`: `joinGuestCart`                                                                                 | repository, products, database                                | view, cart, `orders`              |
| `cart-view.service.ts`     | `CartViewService`: `find`, `readAnswer`, `toChangedAnswer`, `loadCart`                                             | repository, products, promo codes, join                       | resolver (query), cart            |
| `cart.service.ts`          | `CartService`: `add`, `change`, `remove`, `clear`, `applyPromoCode`, `removePromoCode`, the job of abandoned carts | repository, products, promo codes, database, jobs, join, view | resolver (mutations), `demo-data` |
| `cart-checkout.service.ts` | `CartCheckoutService`: `lockForOrder`, `lockOfUser`, `takeForOrder`                                                | repository, products, promo codes                             | `orders`, `account`               |

One direction only: join, then view, then cart; checkout stands alone.

`sales/cart/index.ts` adds `CartJoinService` and `CartCheckoutService`, keeps `CartService`; the
module exports the three. `orders.service.ts` and `account.service.ts` follow. `auth` calls no
method of the cart, `demo-data` keeps `CartService.add`, no spec imports the service.

## Locks

The same calls, in the same transactions and order; only the class that holds them changes.

| Path                  | Calls inside one transaction, before and after                                                                                                | Specs                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| add, change           | cart (`insertOrProlong` or `lockAndProlong`), lines read and written                                                                          | `cart`, `cart-edit`                         |
| join                  | own cart (`insertOrProlong`), guest cart (`lockAndProlong`), lines, promo code, delete guest                                                  | `cart-join`                                 |
| order                 | cart (`lockForOrder`), repeated request, sizes by id (`lockSizes`), promo code (`spend`), delete cart, stock, account by email, order, letter | `orders-repeat`, `orders`, `orders-account` |
| removal of an account | cart (`lockOfUser`), orders (`lockPlacedBy`), user                                                                                            | `account-deletion`                          |
| cancel                | order (`changeStatus`), sizes (`returnStock`), promo code (`takeUseBack`)                                                                     | `order-status`                              |
| pay, refund           | order (`lock`), payment, then as cancel                                                                                                       | `payments`                                  |

Before an order the guest cart is joined in a transaction of its own, as today.

## Helpers of orders

- `order-input.utils.ts`: `checkOrderInput`, `toOrderLines`, `toOrderRow`, `toPaymentStatus`,
  `toNewAccount`.
- `orders.utils.ts`: `toOrderSums`, `toOrder`, `toOrderDetails`, `toOrdersWithItems`,
  `findStatusSources`, `toStatusGuard`: statuses belong to the order itself, a fourth file is not
  worth twenty lines.
- `order-letter.utils.ts`: `toOrderAccount`, `toOrderLetter`.

## Payments

`Listed<T>` and `PaymentSessionStatus` go; the values of Stripe stay `as const`. The five texts of
`StripeService` become `STRIPE_OPERATIONS`.

## Commits

1. This plan.
2. `refactor`: `*.models.ts` and `*.enums.ts`; the emptied `delivery.types.ts` goes.
3. `refactor`: the cart split, its line in `UNSPLIT_FILES` removed.
4. `refactor`: the helpers of orders split.
5. `refactor`: payments.
6. `refactor`: order of constants and types, one-off texts in place.
7. `refactor`: the `description` option of `TextField`, the same change as in MY-938.
8. `feat`: descriptions and `schema.graphql`. `OrderItem` declares the fields that are a copy made
   at the time of the order, so that it does not inherit what the catalog says of them.

`userId`: the resolvers of `sales` take `user.id` once each; the methods that take `user` read its
email too. Nothing to change.

## Check

The checks of `AGENTS.md`; specs of `sales`, `identity/account`, `identity/auth` and
`scripts/demo-data` on a database of their own; `pnpm db:generate` says "No schema changes"; the
schema without descriptions equals that of `main`; an introspection shows no missing description. No
new tests: nothing new behaves.
