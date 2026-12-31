# A copy of a product and its printed card (MY-1005)

Date: 2026-12-31 · Status: approved

Closes stage 14 of the [admin panel](2026-12-27-admin-panel-design.md). It adds two buttons to
[the form of a product](2026-12-30-product-form-design.md). **[author]** marks a decision of the
author, **[proposed]** a choice of this document. The API does not change.

## Intent

A new model often differs from an old one by its color and price: twenty fields should not be typed
again. A card on paper goes to a shelf or to a supplier.

## Not doing

Copies of several products at once, a link between a copy and its source, barcodes, price tags, a
print of the list.

## "Duplicate"

A link in the panel of buttons, for a product in any state. It opens `/products/new?from=<id>`: the
form of a new product, already filled. **[proposed]** The address holds the source, so a reload, a
new tab and "Back" work.

| Copied                                                      | Not copied                   |
| ----------------------------------------------------------- | ---------------------------- |
| name, description, category, gender, price, old price       | address, photos, stock       |
| "New", "Hit", colors with sizes, material, country, release | rating, reviews, date, state |

- What is saved is copied. Unsaved changes of the source are not, and leaving it asks, as always.
- Above the form: "This is a copy of Ember Runner. Give it a name of its own: the address follows
  it." The focus is in "Name". The address is empty until the name changes, so a copy with the old
  name can not be saved by mistake. **[proposed]**
- Nothing exists before "Create draft". Leaving a copy that nobody touched asks nothing; after a
  change it asks, as a new product does.
- The source is loading or can not be read: the same grey page and "Try again" as on the page of a
  product. No such product: "Product not found" with a link to the list.

### Photos

- _Not copied._ Picked. **[proposed]** A copy is mostly another color, so its photos are new ones.
  Under "Photos" the form says, as for any new product, that they are added after the draft.
- _The API copies the files._ A file belongs to one product, and removing it there deletes it from
  the storage, so both can not share one. Each copy would need its own file: a new operation, a copy
  in the storage and new sizes, for photos that are mostly replaced.

## "Print"

A button next to "Duplicate" opens the print window of the browser, which also saves a PDF.
**[author]** As with [an order](2026-12-29-order-print-design.md), printing by the menu of the
browser gives the same sheet.

```
+--------------------------------------------------+
| Swoosh                                           |
|                                                  |
| +----------------+   Ember Runner                |
| |                |   Running, women              |
| |   main photo   |   $129.90   was $159          |
| |                |                               |
| +----------------+   Black   40, 41, 42.5        |
|                      White   39, 40              |
|                                                  |
| The description of the product, all of it.       |
|                                                  |
| Material  Mesh       Release year  2026          |
+--------------------------------------------------+
```

- The sheet shows what is saved, not what is being typed. **[proposed]** With unsaved changes a line
  under the button says so: "The sheet shows the saved product."
- No number of pairs in stock: the sheet goes to people outside of the shop. **[proposed]**
- One sheet of A4, also with the longest description. A product with very many colors goes on to a
  second one instead of being cut.
- Without a photo the text takes its place. A color is told by its name, so black and white reads.
- The name of the PDF is the title of the page: the name of the product.

## Who sees it

| Who           | "Duplicate"                    | "Print" |
| ------------- | ------------------------------ | ------- |
| Administrator | works                          | works   |
| Guest         | off, with the reason of a page | works   |

A manager has no access to the page of a product. A new product has neither button.

## Tests

- Panel: every copied field and every one that is not; ids of the colors are not sent; the source
  stays as it was; a copy with the old name; leaving with and without changes; an unknown source; a
  failure with a retry; a guest; the content of the sheet with and without a photo.
- By hand: the print window on A4, a PDF, the longest description, 20 colors.
