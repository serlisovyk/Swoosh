# Plan: the storefront by the rules (MY-1078)

There is no spec: the one new behavior is two rows of the privacy table, described here; the rest
changes no behavior and follows `ai/rules/`. Only `apps/web` changes. Duplicates of code, styles and
test helpers are other tasks.

## The privacy table

`swoosh.orderPageAddress` holds the address of the order page, with the token of a letter's link
when it was opened from one: it brings the buyer back after the payment page.
`swoosh.plannedPayment` holds the request id of a just placed order paid online: its page starts the
payment by itself and removes it. Both lie in the storage of the tab, so they go when it is closed
at the latest. The test of the table lists the two names first.

## Order of work

1. `docs:` this plan.
2. `fix:` the two rows, with their test.
3. `refactor:` removals: the second `catalog-filters.context.ts`, `styles.navigation`, the unused
   `state` of a review photo, exports nobody imports.
4. `refactor:` the order of constants and types; `isByCourier` moves to `checkout/utils`.
5. `refactor:` awaited values and `??` become steps.
6. `refactor:` hooks: `useLinkConfirmation`, `useResetPasswordForm`, `useCheckout`,
   `useReviewDraft`. The values a form opens with depend on the user, so they are built in `utils/`,
   as `getCheckoutDefaults` is.
7. `refactor:` imports through indexes, `composes` through aliases; `card-ratio` moves to
   `shared/styles`, because the home page takes it too.
8. `refactor:` the shared focus ring.
9. `refactor:` names; the smaller departures in components; raw sizes of CSS into variables.
10. `test:` fake timers instead of waiting for a time; blank lines.
11. `docs:` the README of the app.

## Check

The tests of the components cover what moves; no expectation changes except the privacy table.
`pnpm verify`. `/privacy` and the focus rings in the browser, on the built app. The browser tests
are run by the session that leads the batch.
