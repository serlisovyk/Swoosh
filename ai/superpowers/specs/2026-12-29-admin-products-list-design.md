# The list of products in the panel (MY-1000)

Date: 2026-12-29 · Status: waits for the author

Stage 13 of the [admin panel](2026-12-27-admin-panel-design.md), on the API of
[search and filters](2026-12-29-admin-products-search-design.md). The API does not change.
**[author]** marks a decision of the author, **[proposed]** a choice of this document.

## Not doing

Creating or changing a product (MY-1003), drafts and photos (MY-1001, MY-1004), actions on several
products at once and import **[author]**, a link from the journal to a product (MY-1003).

## The page

`/products`, first in the group "Catalog" of the menu. The administrator works in it, a guest reads
it; for a manager the menu has no link and the address says "This section is for administrators
only." without asking the API, as in [categories](2026-12-29-admin-categories-design.md).

The table of the orders **[author]**, with tabs, a toolbar and pages:

| Column   | What is in it                                             | Sorts |
| -------- | --------------------------------------------------------- | ----- |
| Product  | The first ready photo, or an empty frame, and the name    | yes   |
| Category | Its name                                                  |       |
| Gender   | "Men", "Women", "Kids", "Unisex"                          |       |
| Price    | The price to pay; the old one crossed out under it        | yes   |
| Stock    | The pairs of all sizes and colors; "Sold out" in red at 0 | yes   |
| State    | A dot and "On sale" or "Withdrawn"                        |       |

- Tabs: "All", "On sale", "Withdrawn", without counts: the API gives none. **[proposed]**
- Search by name, up to 100 characters, the limit of the API.
- Filters: category, gender (exactly the value of the product), stock: "In stock", "Running low",
  "Sold out". "Running low" is what the API calls `LOW`; the panel does not repeat its number.
- Sorting: by name, price and stock, both ways, by the headers; below 768px a select. Without a
  choice the newest are first, and with a search the closest names, so the first option of the
  select is then "Best match".
- 20 a page. All of it lives in the address, as for orders: a change opens the first page, "Back"
  undoes it, an unknown value is ignored.
- "No products yet"; "No products match" with a button that clears the search, the filters and the
  tab. Loading and failure as in the other lists.

## Stock

A press on a row opens it under itself: the colors, each with its sizes, their stock and a field of
change. **[author]** Several rows may be open.

- _Picked:_ a row that opens. `Table` gets one general property, what to draw under a row.
- _A dialog or a drawer:_ needs no change of `Table` and can not lose numbers on a change of the
  list, but hides the list, and the task asks for a change right in it.

For each size: the size, "3 in stock", a minus, a field, a plus, and what it will be: "→ 8", read
aloud as "Will be 8"; nothing when it would be below zero.

- The field holds a change, never a total: "+5", "−2", or nothing. A number typed without a sign
  adds. The buttons step it by one, so a phone needs no keyboard with a minus. **[proposed]**
- One "Save stock" for the product sends every changed size of every color in one call, since a
  delivery changes many at once. All are stored or none. Enter in a field saves too. **[proposed]**
- Saved: "Stock saved", the fields are empty, the numbers are those of the answer, so a purchase
  made meanwhile is counted. The total of the row follows. The list is not sorted or filtered again
  until it is read again.
- Taking off more than there is: the API refuses the whole call with `VALIDATION_FAILED` at each
  such size. The panel reads the stock of the product anew, writes under the size "Only 3 in stock",
  says "Nothing was saved: a size does not have that many pairs" and puts the focus in the first
  such field. The typed numbers stay. A change of the field removes its reason. When the stock can
  not be read anew, only the message is shown: a number that may be old is not written.
- A size that is no longer there: "Nothing was saved: a size is no longer there", and the sizes are
  read anew. Any other failure is its message, with the numbers kept.
- While saving, the button waits and the fields can not be changed, also in a row closed and opened
  again: one call at a time.
- Numbers that are not saved are lost when the row is closed, or when the tab, the search, a filter,
  the sorting or the page changes; a change of the list also closes the rows. A line of the open row
  says so. No confirmation. **[proposed]**
- A guest sees the same with fields and buttons off and "A guest can not change the stock."

## Accessibility

- The name is a button with `aria-expanded` that covers the row.
- A field is named "Change of Black, size 42", its buttons "Add one to …" and "Take one from …".
- The focus stays on what was pressed; after "Save stock" goes off it moves to the opened block.

## Edge cases

- A long name wraps. A product without sizes says "No sizes".
- A phone of 375px: a color under a color, a size in one line. A wide screen puts colors side by
  side.
- The API takes 500 changes in a call; a product can have up to 600 sizes. The demo shop has at most
  a few dozen, so the panel does not split the call.
