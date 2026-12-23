# Price and Date Format Plan

**Goal:** every screen shows money and dates the same way. Linear: MY-874, which is also the spec.

## Files

- `packages/shared/src/utils/format/`: `formatPrice(cents)` and `formatDate(date)` on `Intl`, their
  tests, an `index.ts`; `src/utils/index.ts` and `src/index.ts` export them.
- `packages/shared/src/constants/format.constants.ts`: their formatters.
- The README of the package and `ai/map.md`: what the package holds.
- The API rules, the specs, the products plan and one test title: the unit of money is cents.

## Order

1. `formatPrice`.
2. `formatDate`.
3. One name for the unit of money.
4. The map and the README.

## Tests

Prices: zero, whole dollars, cents, one zero of cents, thousands. Dates: the moments before and
after midnight UTC. The tests run in a time zone far from UTC: CI itself runs in UTC and would not
notice a lost one.
