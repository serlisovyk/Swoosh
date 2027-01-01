# The section "Customers": plan

MY-1017, after the [design](../specs/2027-01-01-customers-section-design.md). The list follows the
list of orders, the page of a customer follows the page of an order. The API does not change.

## Order of work

Each step starts with its test and is one commit.

1. `features/customers`: the list, `pages/customers-page`, the route, the menu, the icon `users`.
2. `features/orders`: the cells of the list of orders serve a second list. `PairNames` leaves
   `PairsCell`, `NumberCell` remembers the list only when it is the list of orders.
3. The page of a customer: contacts and purchases, `pages/customer-page`.
4. The orders on that page. Pages of it keep the state of the link, so "Back to customers" keeps the
   search: `ListFooter` takes the component of its links.
5. The link from the page of an order.
6. The group "Customers" of the common search.
7. `apps/web/e2e/panel-customers.e2e.spec.ts`.
8. Docs that became wrong.

## Choices

- The two pages close themselves to a manager and a guest before any component that asks the API is
  drawn; `AdminOnlyPage` stays as it is.
- The orders are asked for when the customer has come: a page of an unknown id asks for no orders.
- `RecordContacts` takes no name on this page: the name is the heading.

## Tests

- `features/customers/components`: the list, its address and states; the page and its orders.
- The link in `order-content`, the group in `search-window`, the menu in `shell`, both addresses for
  each role.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px.
