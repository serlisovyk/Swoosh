# List of orders in the admin panel (MY-977)

The page `/orders`, what "Look" and "Stage 2: list of orders" of the
[design of the panel](2026-12-27-admin-panel-design.md) leave open. That design holds: this one adds
to it.

## Address

| Part             | Values                                                                     | Without it   |
| ---------------- | -------------------------------------------------------------------------- | ------------ |
| `?status=`       | `processing`, `completed`, `cancelled`                                     | every status |
| `?search=<text>` | a part of the name, email or phone, or the whole number                    | no search    |
| `?payment=`      | `paid`, `unpaid`, `refunding`, `refunded`, `refund-failed`, `cash`, `card` | any payment  |
| `?delivery=`     | `courier`, `pickup`                                                        | any delivery |
| `?sort=`         | `oldest`, `total-desc`, `total-asc`                                        | newest first |
| `?page=<n>`      | from 1                                                                     | 1            |

- A wrong value is dropped: the list opens as if it were not there.
- The search is trimmed and cut to 254 characters, what the API takes; an empty one is no search.
- A change of the tab, search, a filter or the sorting drops `page`. Defaults are never written.
- A page after the last one is replaced in the history by the last one. With nothing found the page
  is 1.
- Tabs and numbers of pages are links with the whole address, so one opens in a new tab.
- "Back" and "Forward" walk the lists, and the field of the search follows the address. A search
  replaces the entry of the history.
- A new page of the list opens at its top; a filter, a sorting and the search keep the scroll.

## From the top

- The heading "Orders".
- Tabs "All", "Processing", "Completed", "Cancelled", each with its count. "All" is their sum. The
  open one is underlined in orange and marked for a screen reader. Without an answer, at the first
  load and after a failure, they have no counts.
- "Search", with the placeholder "Number, name, email or phone".
- "Payment": "All", "Paid online", "Not paid", "Refunding", "Refunded", "Refund failed", "Cash",
  "Card on receipt". "Delivery": "All", "Courier", "Pickup".
- Below 768px "Sort": "Newest first", "Oldest first", "Total: high to low", "Total: low to high".
  From 768px the headers "Order" and "Total" sort: a first press of "Total" puts the largest first.
- The table.
- "1 to 20 of 214" and the numbers of pages. One page has no numbers.

## A row

- Order: the number, under it `Dec 27, 2026, 10:42 AM` by the clock of the browser. The year is
  always written: a list goes over years.
- Pairs: a small photo of each of the first two lines, the name and the color of the first one, and
  "and N more", where N is every other pair of the order, so two of one kind are "and 1 more". A
  product without a photo has an empty grey square. The photos are decorations for a screen reader.
- Customer: the full name, under it the email. A long one breaks inside the column.
- Payment: what the filter calls it; "Online" for an online order with nothing to pay. "Refund
  failed" is red.
- Status: a colored dot, orange, green or grey, and the word in the color of the text. The mockup
  colors the word too, but the green of `@swoosh/ui` is too pale to read.
- Total: `$139`, `$139.50`.

Below 768px a row is a card: the name of each column, then its value.

## States

| State                                   | In place of the rows                                       |
| --------------------------------------- | ---------------------------------------------------------- |
| First load                              | the skeleton of the table                                  |
| Next load                               | the old rows, pale, until the new ones come                |
| Nothing under the search or the filters | "No orders match" and "Clear search and filters"           |
| An empty tab, no search and no filters  | "No orders match": the other tabs are right above          |
| No orders at all                        | "No orders yet"                                            |
| The API fails                           | the message of the failure and "Try again"; the rest stays |

- "Clear search and filters" empties the search and both filters; the tab and the sorting stay.
- An order placed since the last visit is there when the list is opened again: what was read before
  is shown pale until the API answers.
- An answer to an earlier search never replaces that of a later one.

## Keyboard and screen reader

- The order of Tab is the order of the page. Every control is a link, a button or a field with a
  visible label.
- After "Try again" the focus goes to the list, after "Clear search and filters" to the search: the
  button that was pressed is gone.
- A screen reader hears "Loading", then the line "1 to 20 of 214" or what stands instead of rows.
- The table is named "Orders"; a sorted header says its direction.
