# Categories in the panel (MY-998)

Date: 2026-12-29 · Status: approved

Stage 12 of the [admin panel](2026-12-27-admin-panel-design.md) and the first form of the panel that
creates something. The [forms](../../decisions/2026-12-26-forms-package.md) and the
[journal](2026-12-29-staff-journal-design.md) get what it needs. **[author]** marks a decision of
the author, **[proposed]** a choice of this document.

## Not doing

Categories inside categories, pictures of categories, a count of products in the list, a search or
pages: a shop has a handful of categories and the API lists at most a hundred.

## The page

`/categories`, a new group "Catalog" of the menu, after "Requests". A table in the order of the
site:

| Column  | What is in it                                                         |
| ------- | --------------------------------------------------------------------- |
| Name    | The name, with a link to the category on the storefront, in a new tab |
| Address | `running`                                                             |
| Order   | "Move up" and "Move down"                                             |
|         | "Edit" and "Delete"                                                   |

Above it: "New category". Nothing yet: "No categories yet". Loading and failure as in the other
lists. Under the title: "The site shows a change within a few minutes."

## Order

Two buttons in each row, saved at once. **[proposed]**

- The first row can not move up, the last can not move down. While a move is saved, the buttons
  wait.
- The focus stays on the pressed button; at the edge it goes to the other one of the row. A screen
  reader hears "Running, 2 of 6".

Not picked:

- _A number in the form_, as the API has it now: to put a category between two others a person
  recounts the rest by hand.
- _Dragging:_ needs a library and buttons for the keyboard anyway.

## The form

A dialog over the list, one for creating and changing. **[proposed]** It has two fields; the product
and the article will have pages of their own with the same `Form`.

| Field   | Rules                                                                    |
| ------- | ------------------------------------------------------------------------ |
| Name    | Required, up to 100 characters, unique in any case of letters            |
| Address | Required, up to 100, small Latin letters, digits, single hyphens; unique |

- **Creating:** the address follows the name until the person edits it. A name without Latin letters
  or digits leaves it empty. The new category goes last.
- **Changing:** the address does not follow the name. Once it differs from the saved one, the form
  says: "Links to the old address will stop working."
- Errors of the API stand at their fields: "This name is taken", "This address is taken". Anything
  else stands above the button.
- Saved: the dialog closes, a message says "Category created" or "Category saved", the list shows
  it. The focus returns to the button that opened the dialog.

## Deleting

A confirmation with the name. The API refuses while the category has products, also those taken off
sale. The dialog then says: "This category still has products, maybe ones taken off sale. Move them
to another category first." A category that is already gone: the message and the list is read again.

## Who sees it

| Who           | Menu     | The page                                         |
| ------------- | -------- | ------------------------------------------------ |
| Administrator | the link | works                                            |
| Manager       | no link  | "This section is for administrators only."       |
| Guest         | the link | the list; buttons are off, with the usual reason |

A manager sees less than a guest here: the task asks for it, and the list itself is public.

## The API

- `moveCategory(id, place)`, for administrators: puts the category at this place of the list,
  counted from one, and numbers the rest again in one transaction. A place past the end is the last
  one. Answers with the whole list.
- `position` leaves the inputs of `createCategory` and `updateCategory`: a new category goes last,
  and there is one way to change the order. Nothing but the tests sends it today. **[proposed]**
- Reading, the other rules and the errors stay.

## Journal

A new section `CATEGORIES`, for administrators only, as products are. The subject is the name of the
category. An entry leads to `/categories`, except for a deletion.

| Action             | Changes                                               |
| ------------------ | ----------------------------------------------------- |
| `CATEGORY_CREATED` | `SLUG`: nothing to `running`                          |
| `CATEGORY_CHANGED` | `NAME`, `SLUG`, `POSITION` (the place): before, after |
| `CATEGORY_DELETED` | none                                                  |

A move writes one entry, for the category that was moved. A change without a difference writes
nothing. Each entry is in the transaction of its change; this brings a migration.

## Shared code

- `@swoosh/forms`: a text field can take its value from another one until it is edited. The product
  and the article need the same.
- `@swoosh/shared`: `toSlug`, moved from the demo data of the API.
- The panel: a link of the menu names the roles that see it.
