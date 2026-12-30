# Orders and products as CSV (MY-1008)

Date: 2026-12-30 · Status: approved

Stage 16 of the [admin panel](2026-12-27-admin-panel-design.md): what a client of `/graphql` gets.
The button is MY-1009; the file of subscribers (MY-1016) follows the same rules. **[author]** marks
a decision of the author, **[proposed]** a choice of this document.

## Intent

The accountant needs the orders, the buyer of stock needs the pairs that are left. Both work in
Excel. The format is CSV, no `.xlsx`. **[author]**

## Not doing

Loading data from a file, a choice of columns, a file that is made in the background and mailed, a
filter by dates: the lists have none, and in the file Excel filters the column "Placed".

## How the file reaches the panel

| Operation                            | Who                    | Gives           |
| ------------------------------------ | ---------------------- | --------------- |
| `adminOrdersCsv(input, separator)`   | manager, administrator | the text of CSV |
| `adminProductsCsv(input, separator)` | anyone, like the list  | the text of CSV |

`input` is that of the list without the page: the same search, filters and order.

- _A query that gives the text._ Picked. **[proposed]** The rule of the project stays whole: what a
  front end reads is a query. Access, checks, errors and the end of a session work as everywhere;
  the panel makes a file from the text. The price: the text is in memory as a whole, so the number
  of rows has a limit.
- _An address of its own, `GET /export/orders.csv`._ The browser saves the file by itself, and it
  can be of any size. But today access is checked only for GraphQL: the guard, the checks of the
  input and the errors would need a second version, and a session that ended would save a file with
  the text of an error.
- _The panel collects the pages of the list._ Nothing new in the API, but 10 000 orders are 100
  requests, above the limit of 60 a minute, and an order placed meanwhile shifts the pages.

## Orders

One row per order, the newest first unless the list is sorted. **[proposed]**

| Columns                                                                    | Notes                                |
| -------------------------------------------------------------------------- | ------------------------------------ |
| Number, Placed (UTC), Status                                               | `2026-12-30 16:28`; status as a word |
| Payment, Payment status, Delivery                                          | as the panel writes them             |
| First name, Last name, Email, Phone                                        |                                      |
| Shop or address                                                            | one line                             |
| Pairs                                                                      | `Ember Runner, Black, 42 x 2; …`     |
| Number of pairs                                                            |                                      |
| Subtotal, Sale discount, Promo code, Promo discount, Delivery price, Total | in dollars, `129.90`, without a sign |
| Comment                                                                    | of the buyer                         |

The note of the staff and the reason of a cancellation stay in the panel: a file goes further than
the people they were written for.

## Products

One row per size: whoever orders a delivery needs to know that 42 is gone, not that 30 pairs are
left. **[proposed]** So the file has more rows than the list has products.

Name, Address, Category, For, State ("Draft", "On sale", "Withdrawn"), Color, Size, In stock, Price,
Old price, Material, Country, Release year.

## So that Excel reads it

- UTF-8 with a mark at the start, or Excel breaks letters outside of English. Lines end with `\r\n`,
  a value with a separator, a quote or a line break stands in quotes.
- `separator`: `COMMA` writes `a,b` and `129.90`, `SEMICOLON` writes `a;b` and `129,90`.
  **[proposed]** Excel splits a file by the regional settings of Windows. With the American ones it
  waits for a comma; with the German, Ukrainian and most European ones for a semicolon, and a file
  with commas lands in one column. The panel picks by the language of the browser (MY-1009). A
  person whose Windows and browser differ imports the file through "Data, From Text/CSV".
- A text that begins with `=`, `+`, `-`, `@`, a tab or a line break gets `'` in front: the name
  `=1+1` stays a text and is never run as a formula. So does `=`, `+`, `-` or `@` right after a `,`,
  a `;`, a tab or a line break inside a text, `a;=1+1` is written `a;'=1+1`: the file may be opened
  with the other separator, which cuts the text there and would start a cell with the sign. Quotes
  between the two change nothing, a program may drop them.
- A phone gets the apostrophe always and keeps the digits as they are stored, `'15550102030`, or
  Excel would round a long number. No `+` is added: a stored phone may have no code of a country.

Rejected: a first line `sep=,`. Excel then may ignore the mark of UTF-8, and other programs show the
line as data.

## Limits

- At most 10 000 orders or products under the filters. More: nothing is made, and the answer is
  `VALIDATION_FAILED` with `input: TOO_LONG`, so the panel can ask for a narrower filter.
  **[proposed]**
- 5 files a minute.
- 10 000 orders take at most 3 seconds on the machine of a developer; measured before the hand-over.
- Nothing found: the row of headings only.

## Personal data

- The file is never stored, neither on the server nor in the cache of the panel.
- A guest gets `UNAUTHORIZED` for orders, a buyer `FORBIDDEN`.
- The journal does not record it: it tells who changed what, and a download changes nothing. The log
  of the API gets a line with the id of the person and the number of orders. **[proposed]**

## Where it lives

The making of CSV in `apps/api/src/shared/utils/csv`, the columns next to their lists in the modules
of orders and products. No migration, no new library, no new address. "On sale", "Draft" and
"Withdrawn" move from the panel to `@swoosh/shared`: both write them now.

## Tests

- Unit: quotes, separators and line breaks inside a value, each beginning of a formula, both
  separators with their prices, letters outside of English.
- Integration: the file has the orders of the filtered list in its order, all pages of them; a
  guest, a buyer, a manager; one row per size of a product; nothing found; more than the limit.
- By hand: the file opened in LibreOffice. Excel is not on this machine: the author looks at it
  once.
