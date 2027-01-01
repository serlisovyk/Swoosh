# The numbers for the home page: plan

MY-1025, after the [design](../specs/2027-01-01-statistics-design.md). The new module
`modules/statistics` only puts numbers together, as `modules/search` does.

## Order of work

Each step starts with its test and is one commit.

1. The rule of a kept order leaves the file of the buyer: `isKeptOrder` in `orders.utils.ts`.
2. `/today` takes that rule.
3. The day is counted in one place: `shared/utils/day.utils.ts`.
4. The sums of orders get `OrderTotalsService` and its repository: the repository of orders has no
   room for more under the limit of lines.
5. `statistics(days)`: orders, individual orders and messages count their own by day.
6. `attention`: each module counts with the filter of its list.
7. Docs that became wrong.

## Choices

- The day of a row is its date in UTC, as text `2027-01-01`, also in the answer: a `DateTime` at
  midnight would show as the day before in a browser west of UTC.
- The days go from the oldest to today.
- `revenue` is a `Float` of whole cents, as the sums of a buyer: a year outgrows `Int`.
- The current period has no upper end, as `/today`; the earlier one ends `days` days before now.
- `totals` are the sums of the listed days.

## Tests

- API, integration: `tests/integration/statistics`, with a faked clock for the days; the bot.
- API, unit: the helpers of the day and of the statistics.

## Check

`pnpm verify`, the integration and browser tests, the two queries on a running server, and the time
of a year of 100 000 orders with the year before it.
