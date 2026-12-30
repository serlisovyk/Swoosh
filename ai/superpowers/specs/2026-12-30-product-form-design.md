# The form of a product (MY-1003)

Date: 2026-12-30 · Status: waits for the author

Part of stage 14 of the [admin panel](2026-12-27-admin-panel-design.md), on the API of
[a product by id and drafts](2026-12-29-product-draft-design.md). **[author]** marks a decision of
the author, **[proposed]** a choice of this document.

## Intent

The owner fills the shop without a script: creates a product, changes it, puts it on sale and takes
it off.

## Not doing

Photos (MY-1004), a copy and the print (MY-1005), a look at a draft on the storefront, saving by
itself while a person types, changing several products at once.

## The page

`/products/new` and `/products/:id`. One page with everything on it. **[proposed]**

| Block            | Fields                                                |
| ---------------- | ----------------------------------------------------- |
| Product          | Name, address, description, category, gender          |
| Price            | Price, old price, "New", "Hit"                        |
| Colors and sizes | For each color: name, shade, sizes; "Add color"       |
| Details          | Material, country, release year: all three optional   |
| Photos           | Comes with MY-1004; until then the block is not there |
| Stock            | The block of the list, see "Stock"                    |

The state and the buttons stand at the right and stay in view; on a phone they stick to the bottom.

- _One page._ Picked. A change of a price takes one press, the browser finds any field, and an error
  is never on another step.
- _Steps._ Shorter screens for the first product, but every later change starts with a search for
  the right step, and an error of the API may belong to a step that is closed.

## States and buttons

| State           | Buttons                            |
| --------------- | ---------------------------------- |
| Not created yet | "Create draft"                     |
| Draft           | "Publish", "Save draft"            |
| On sale         | "Save changes", "Take off sale"    |
| Withdrawn       | "Put back on sale", "Save changes" |

- "Create draft" opens the page of the new product in place of the empty form, so "Back" returns to
  the list.
- "Publish" and "Put back on sale" save the changes in the same request: what goes on sale is what
  the person sees. **[proposed]**
- "Take off sale" sends only the state. It works with a half-filled form and leaves the changes
  unsaved. It asks nothing, because one press puts the product back. **[proposed]**
- "Publish" without a ready photo asks first: "This product has no photos. The site will show 'No
  photo'." **[author]**
- Under the buttons: "Buyers do not see a draft." or "The site shows a change within a few minutes."
  A product that was published has a link to its page on the site.

## Fields

The limits are those of the API, from `@swoosh/shared`.

- **Address:** follows the name while the product is created, until the person edits it. On a
  published product a changed address warns: "Links to the old address will stop working."
- **Price:** in dollars with at most two decimals, `129` or `129.90`. The old price must be higher;
  the refusal stands at the old price.
- **Category:** a select. A shop without categories says so and links to them.
- **Shade:** the color picker of the browser. A new color starts black. **[proposed]**
- **Sizes:** one text field per color, `40, 41, 42.5`. A new color takes the sizes of the one above
  it. Quick to type, to copy and to read aloud; thirty switches per color are not. **[proposed]**
- An empty optional field is sent as `null`.

A size with pairs in stock can not be removed. The field says which: "41 and 42 have pairs in stock
and can not be removed", and leaving one out is refused before the request. The button that removes
such a color is off, with the same reason. When pairs arrive while the form is open, the API refuses
and the form reads the stock anew.

## Stock

The block of the list from [MY-1000](2026-12-29-admin-products-list-design.md), with its own "Save
stock". It works once the draft exists. **[proposed]**

- _A separate block._ Picked. Creating and adding pairs are two requests in any case. As two
  buttons, each one succeeds or fails alone and says so. Nobody meets "the product was created, its
  stock was not".
- _Pairs next to the sizes, one button._ One press less, but the form then has to explain a half
  success, and a number of pairs typed an hour ago would overwrite sales.

A size that was just added gets its line in the block after it is saved.

## Two people edit one product

The second one learns about it and decides. **[proposed]** The notes of orders work the same way.

- `Product` gets a `version`; `updateProduct` takes the version that was read. When it is an older
  one, nothing is saved and the answer is `version: CHANGED`. A request without a version works as
  today. The version grows with each `updateProduct`, not with sales and stock.
- The form keeps what was typed and says: "Someone changed this product while you were editing.
  Nothing was saved." Two buttons: "Show the new version", which drops the typed changes, and "Save
  mine anyway".
- Only the fields that a person changed are sent, so "Save mine anyway" leaves alone the rest of
  what the other one did. The colors with their sizes count as one field.
- One migration: the column, 1 for every product.

Rejected: the later one wins silently, as the API does today. It costs nothing, but a price set by
one person comes back without a trace.

## Nothing is lost

- Leaving with unsaved changes asks: a link, "Back" and "Forward", closing the tab. The numbers of
  the stock count too. Nothing is asked after a save.
- Errors stand at their fields, also those of the API and of one color among several. The focus goes
  to the first. An error without a field stands above the buttons.
- No connection: the message, and everything typed stays.
- The session ended: the page stays and says "Your session has ended. Sign in in another tab, then
  save again." Today the panel leaves for the sign-in at once, and the form would be lost.
  **[proposed]**
- "Create draft" whose answer got lost may be pressed again: the address is then taken, and the
  draft is in the list.

## Who sees it

| Who           | The page                                                     |
| ------------- | ------------------------------------------------------------ |
| Administrator | works                                                        |
| Manager       | "This section is for administrators only."                   |
| Guest         | the filled form; fields and buttons are off, with the reason |

An unknown product: "Product not found" with a link to the list.

## What changes around it

- **List:** a button "New product" and a column with "Edit", "View" for a guest. A press on the row
  still opens the stock. A new state "Draft" with a tab of its own; "Withdrawn" no longer finds
  drafts.
- **Journal:** an entry about a product leads to its page.
- **Categories:** the refusal to delete one mentions drafts.
- **`@swoosh/forms`:** a select, and a list of repeated groups of fields for the colors.

## Tests

- API, integration: an old version is refused and changes nothing; the current one and none at all
  pass; a sale does not change it.
- Panel: each state with its buttons, prices and sizes read from text, errors at the fields of a
  color, the conflict with both answers, leaving with and without changes, the end of the session, a
  guest and a manager.
- Browser: an administrator creates a product, adds pairs, publishes it, finds it on the storefront
  and takes it off sale.
