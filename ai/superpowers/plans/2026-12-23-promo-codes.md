# Promo Codes Plan

**Goal:** the administrator keeps promo codes, a cart takes one. Linear: MY-855. Behavior:
`ai/superpowers/specs/2026-12-23-promo-codes-design.md`.

## Choices

- **The cart asks the promo codes**, never the other way round. The rules of a code are a pure
  function in `modules/promo-codes`; the cart gives it the full price sum.
- **A refusal is a field error of `code`**, as other wrong values: five new field codes, no new
  error code. The mark in the cart reuses the same words.
- **An update replaces the whole code.** With a partial one, a limit left out and a limit set to
  `null` would mean different things.
- **The code is kept normalized**, so a plain unique index is enough.
- **A check in the table** holds "percent or amount".
- **No apply creates a cart:** a code fits only a cart with a full price sum.
- **The bounds of a date** move from the blog to `shared/constants`: the end of a code needs them.

## Files

- `packages/shared`: two field limits, five field codes.
- `apps/api/src/modules/promo-codes`: table, repository, service, resolver, input, types, constants,
  utils; a migration.
- `apps/api/src/modules/cart`: `carts.promo_code_id` and its migration, two mutations,
  `Cart.promoCode`, the join.

## Order

1. Share the bounds of a date.
2. The codes of the administrator.
3. The code of a cart, with its own rate limit.
4. The join.
5. The map.

## Tests

Unit: every reason, rounding, the amount above the sum, the full price sum. On the test database,
through GraphQL: the operations of the administrator and who may call them, refused input, apply and
remove for a guest and a buyer, every refusal, a code that stops to fit and fits again, the limit of
calls, the join.

## Check by hand

The built app on its own database: create a code, apply it in another case with spaces, the
refusals, a percent that needs rounding, an amount above the sum, the limit of calls.
