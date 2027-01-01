# The section "Subscribers": plan

MY-1018, after the [design](../specs/2027-01-01-subscribers-section-design.md). It follows the
customers section for the list, the categories for the removal and the orders for the file.

## Order of work

Each step starts with its test and is one commit.

1. API: `NewsletterSubscriptionsInput` takes `search`; the schema.
2. API: the removal writes `NEWSLETTER_SUBSCRIPTION_DELETED` in its transaction, with a migration.
   The panel names the entry in the same commit, since its labels cover every action.
3. Panel: the icon `at-sign`, `features/subscribers` with the list, `pages/subscribers-page`, the
   route and the menu.
4. Panel: the removal.
5. Panel: the file.
6. `apps/web/e2e/panel-subscribers.e2e.spec.ts`.
7. Docs that became wrong.

## Choices

- The search is `toSearchFilter` of the requests, on the address alone.
- `toRemovalEntry` takes any record with an id and a date of creation, not only a request.
- Whether there is anyone at all is asked in the query of the list, as a second field with one item
  and no search: a search that finds nothing must not turn the button of the file off.
- After a removal the row leaves the cache and the list is read again: the total and the pages
  change. The focus goes to a neighbour, or to the results when the page had one row.

## Tests

- API: `tests/integration/forms/newsletter`, the search and the removal in files of their own.
- Panel: the list, the removal and the file in `features/subscribers/components`; the menu, the
  address for each role and the name of the entry in the journal.

## Check

`pnpm verify`, the integration and browser tests, and by hand at 1280 and 375px.
