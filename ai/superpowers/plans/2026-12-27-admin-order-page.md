# Page of an order in the admin panel (MY-982)

Spec: `../specs/2026-12-27-admin-order-page-design.md`.

## Choices

- All in `features/orders`, beside the list. `OrderPage` in `pages/` gives the id of the address to
  `OrderView`, which holds the heading: the way back stands above it, and the number comes with the
  order. While there is no order the heading is "Order", hidden from the eye, so the page keeps one
  `h1`.
- `ROUTES.ORDER(id)` in `shared/config`, as in the storefront.
- **The way back** is the query of the list in the `state` of the link: it survives a reload and
  does not make the address of an order longer. The other way, a parameter in the address, would go
  into every link that is sent to a colleague.
- **The row as a link**: the link of the number has an `::after` over the row. `Table` of
  `@swoosh/ui` gets `position: relative` on its row, its only change.
- **Pairs** use `Table` with columns of their own and `PairPhoto` of the list, which gets a folder
  of its own, since two cells use it. A line has no id, so its key is slug, color and size.
- `useAdminOrderQuery`: `cache-and-network`. `NOT_FOUND` and `BAD_REQUEST` both mean "not found", as
  in the storefront.
- **The note** is its own hook, `useOrderNote`: the text, the version it was read with, and the note
  of another person. `useChangeOrderNoteMutation` sends `null` for an empty text, because `''` is
  refused as `REQUIRED`. The answer is an `AdminOrder`, so the cache updates the page by itself.
- On `version: CHANGED` the order is asked again and its note is shown above the field. It is asked
  by `client.query`: a failure of that read must not replace the page and lose the typed text.
- "Save" turns off after a save, so the focus moves to the block of the note, not to the body.
- No `@swoosh/forms`: one field that saves in place is less than a form with a list of fields.
- No new dependency.

## Order

Tests first, on the whole panel with a stubbed API.

1. `Table`: the row can hold a link that covers it. Styles only, so no test.
2. The route, the request, the states, the way there and back.
3. The page: status, pairs, sums, payment, customer, delivery, comment.
4. The note.
5. `apps/admin/README.md`; `ai/map.md` if it became wrong; MY-979 gets the page of a guest in the
   tracker.

## Tests

- The list: the link of a row; back to the same filters; back without them.
- The page: courier and pickup; paid online, not paid, cash in processing and completed; with and
  without a sale, a promo code, a comment; no photo; the status changed by a person with and without
  a name, and by the shop.
- States: skeleton, not found, an address of no id, failure and retry.
- The note: saved, removed, a failure keeps the text, another note meanwhile and the save after it,
  a second press while saving.

## Checks

`pnpm verify`; the tests of `@swoosh/ui` cover the storefront, which has no `Table`. A browser at
360, 390, 768, 1024 and 1440px against an API with orders of one pair and of twenty, by mouse and
keyboard, with axe; two tabs that change one note.
