# A buyer with their orders, and the subscribers as a file: plan

MY-1016, after the [design](../specs/2027-01-01-customer-and-subscribers-design.md). Only the API.

## Order of work

Each step starts with its test and is one commit.

1. `users` searches the name too; the schema.
2. `AdminOrder` gets `customerId`: the account of the order, or the confirmed account with its
   email.
3. A module `sales/customers`: `customer` and `customerOrders`. The orders of a buyer and their
   numbers come from `OrderHistoryService`, with the ownership rule of the account on the site; one
   query counts and sums. It is a module of sales, since users must not import orders.
4. `adminSearch` gets the group `customers` from `UsersService`, role `USER`, null for a manager.
5. `newsletterSubscriptionsCsv`: one query of at most the limit and one row more.
6. Docs that became wrong.

## Tests

Integration, in `apps/api/tests/integration`: `identity/users`, `sales/customers`, `search` and
`forms/newsletter`, with the cases of the design.

## Check

`pnpm verify`, the integration and browser tests, and the operations by hand on a running API.
