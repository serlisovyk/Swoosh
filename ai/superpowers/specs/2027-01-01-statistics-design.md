# The numbers for the home page of the panel (MY-1025)

Date: 2027-01-01 · Status: proposed

The first task of stage 23 of the [admin panel](2026-12-27-admin-panel-design.md): the API. The
panel shows the numbers in MY-1026, where the way of drawing charts is chosen. **[author]** marks a
decision of the author, **[proposed]** a choice of this document.

## Intent

The owner opens the panel in the morning and wants to know in a minute how the shop is doing and
what can not wait. Today that means five sections.

## Not doing

Visits and conversion **[author]**. Profit and the cost of a pair. Reports for taxes. The best
products and buyers. Periods of any two dates. The home page itself.

## The requests

| Operation          | What it gives                                                      |
| ------------------ | ------------------------------------------------------------------ |
| `statistics(days)` | The last days one by one, their sums, and the sums of those before |
| `attention`        | What waits for the staff, each as a number                         |

- _Two requests._ Picked. **[proposed]** When the charts fail, the list of what waits stays.
- Open to anyone, 30 times a minute from one address: a guest sees the same numbers **[author]**,
  and there is no personal data in them. A manager gets all of them too; the panel hides the lines
  that lead to sections closed to them.
- A new module `modules/statistics` only puts the numbers together, as the common search does.
  Orders, requests, reviews and products each count their own.

## By days

`statistics(days: 30)` is today and the 29 days before it, from 1 to 366. The panel needs 7, 30
and 90.

| Field          | What it counts                                                |
| -------------- | ------------------------------------------------------------- |
| `orderCount`   | The orders placed on that day that are kept                   |
| `revenue`      | Their sum with the delivery and the promo code, in cents      |
| `requestCount` | Requests for an individual order and messages, without `SPAM` |

A day without orders is a zero, not a gap.

**What is an order that is kept**

- _Every order but the cancelled ones and those whose money is returned or on its way back._ Picked.
  **[proposed]** It is the rule of the sum on the page of a buyer, and the code is the same. An
  order paid on receipt counts at once: the day shows what was sold, not what came to the bank.
- An online order that is not paid yet counts too. It is cancelled by itself after two hours, so
  only the numbers of today may go down.
- _Only what is completed._ Surely earned money, but the last days would always look bad: an order
  is on its way for a few days.
- _Only what is paid or completed._ Closer to the bank, but the day of an order would change its sum
  a week later.

A cancelled or returned order leaves the day it was placed on, not the day of the return. So a past
day may become smaller.

**The bot.** `/today` leaves out only cancelled orders today. It takes the same rule and the same
code, or the two would differ after each return. Its text stays.

**When a day starts**

- _At midnight UTC._ Picked. **[proposed]** The bot, the files of CSV and the dates on the site are
  in UTC already, and such a day always has 24 hours. The price: the list of orders shows the time
  of the browser, so an order placed just after midnight there may belong to the day before here.
  The home page says "Days are in UTC".
- _In the time zone of the shop, a new value in "Shop details"._ Right for the owner, but the bot,
  the files and the site have to move to it too, and a day has 23 or 25 hours twice a year. It can
  be added later: the day is counted in one place.
- _In the time zone of the browser._ Two people would see different numbers, and the bot a third.

**The comparison.** `previousTotals` are the sums of as many days before. Today is not over, so the
earlier period ends at the same minute of its last day: at noon a half of a day is compared with a
half. **[proposed]** Without it every morning would look like a fall.

## What waits

| Field                     | What it counts                   | The list it equals               |
| ------------------------- | -------------------------------- | -------------------------------- |
| `processingOrderCount`    | Orders that are not sent         | Orders, "Processing"             |
| `failedRefundCount`       | Money that could not be returned | Orders, payment "Refund failed"  |
| `pendingReviewCount`      | Reviews to check                 | Reviews, "Pending"               |
| `newIndividualOrderCount` | New requests                     | Custom orders, "New"             |
| `newContactRequestCount`  | New messages                     | Messages, "New"                  |
| `lowStockProductCount`    | 1 to 10 pairs left, on sale      | Products, on sale, "Running low" |
| `soldOutProductCount`     | No pairs left, on sale           | Products, on sale, "Sold out"    |

- Each number uses the filter of its list, so the two can not differ.
- Drafts and products taken off sale do not wait for pairs. **[proposed]**
- Sold out is beside the task, which names only "running low": an empty shelf is worse. It is the
  same query. **[proposed]**

## Speed

A year with 100 000 orders, and the year before it, answer within a second on the test database; the
time goes to the report. The orders have an index by their date. Requests and messages have none:
one is added, with a migration, only if the measurement asks for it.

## Tests

- API, integration: an order of each status and payment on a day; a promo code and a paid delivery;
  a cancelled and a returned order leave their day; an order a second before and after midnight UTC.
- Zeros for an empty shop and for a day without orders; 1, 366, 0 and 367 days.
- The previous period: an order just inside and just outside of each of its ends.
- Requests and messages with and without `SPAM`.
- `/today` of the bot equals the last day of `statistics`.
- Each number of `attention` against the `total` of its list with the same filter.
- A guest, a buyer, a manager and an administrator get the same; the limit by address.
