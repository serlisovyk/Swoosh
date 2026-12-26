# The address of the catalog (MY-890, MY-892, MY-893)

The catalog keeps everything it shows in its address: a link opens the same list for another person,
and Back and Forward walk through the lists.

## Address

| Part               | Values                                        | Without it  |
| ------------------ | --------------------------------------------- | ----------- |
| `/catalog`         | every product                                 |             |
| `/catalog/men`     | `genders: [MEN]`                              |             |
| `/catalog/women`   | `genders: [WOMEN]`                            |             |
| `/catalog/kids`    | `genders: [KIDS]`                             |             |
| `/catalog/sale`    | `hasDiscount: true`                           |             |
| `/catalog/new`     | `isNew: true`                                 |             |
| `/catalog/hits`    | `isHit: true`                                 |             |
| `?category=<slug>` | one category, inside the section              | every one   |
| `?size=<n>`        | a size from 15 to 60, may repeat              | every one   |
| `?color=<name>`    | a color, may repeat                           | every one   |
| `?material=<name>` | a material, may repeat                        | every one   |
| `?minPrice=<n>`    | whole dollars                                 | the lowest  |
| `?maxPrice=<n>`    | whole dollars                                 | the highest |
| `?search=<text>`   | a text looked for in the names                | no search   |
| `?sort=<order>`    | `oldest`, `price-asc`, `price-desc`, `rating` | newest      |
| `?page=<n>`        | from 1 to 10000, the API takes it             | 1           |
| `?pageSize=<n>`    | 9, 12, 18 or 24 products a page               | 18          |

- Any other section is "Page not found".
- A wrong value, an unknown category slug and a single value written twice are dropped: the list
  opens as if they were not there. The links of the page do not carry them on.
- A repeated value of a list is taken once, and at most 50 of them: the API refuses more.
- A lowest price above the highest one drops both.
- A size, color or material that no product has stays chosen: the link finds nothing, not all.
- Page 1, 18 products and the newest first are never written. A new filter, sort or size of the page
  goes back to page 1. Page numbers and sizes of a page keep the filters.
- The search text is trimmed and cut to 100 characters; an empty one is no search.
- The search is not a filter: filters, sort and pages keep it, and "Reset all" leaves it.
- Other parameters are ignored.

## Search

- The field is a plain form that opens `/catalog?search=<text>`. It suggests nothing.
- From 768px: the magnifier in the header opens the field over the links of the catalog and stands
  black beside it; there it sends the search. A click outside or Escape closes the field.
- Below 768px: the field is the first row of the menu.
- Every field holds the text of the address.
- A search without a chosen sort puts the most alike names first and forgives a typo. The sort names
  it "Most relevant"; the address does not hold it.
- The heading is `Search results for “<text>”` with the number of products, the breadcrumbs end with
  "Catalog search".
- Nothing found: no filters and no number, but a message, the field and "Go to the catalog". With
  chosen filters it is the usual "Nothing matches these filters.", which keeps the search.
- The field has no visible label, as in the design: its name is read by a screen reader.

## Filters and sort

- The values come from the API: categories, sizes, colors, materials and the range of prices of
  everything on sale, the same in every section.
- A choice applies at once: it adds a step to the history, so Back takes it away. The price applies
  when a handle is released, when a field is left, or by Enter in it.
- While the new list comes, the old one stays, pale, and is marked as busy.
- From 1200px: a bar across the window with category, size, price, color, material and, once
  something is chosen, "Reset all". Category is a list with "All categories"; size, color and
  material open a panel of checkboxes and name the choice, or "3 selected".
- Below 1200px: "Show filters" opens a panel from the side with the same controls and a button that
  closes it. Under "Show filters" stand the chosen values, each with a cross, and "Reset all".
- Sort: "Newest first", "Oldest first", "Price: low to high", "Price: high to low", "Top rated".
- The values cannot be read: the list without the bar and the button.

## What a person sees

- Breadcrumbs: the shop, then the section when a category is chosen, then the name of the page.
- The heading: the name of the category, else of the section, and the number of products.
- "Shown 18 of 41 products", "Show by" with the four sizes from 1200px, the sort, the grid and the
  numbers of pages.
- While the list is read: six blank cards.
- No products at all: "No products here yet."
- Nothing matches the filters: "Nothing matches these filters." and "Reset filters".
- A page past the last one: "Nothing found" and a link to the first page.
- The API cannot be read: the heading without a number and a message.

## Differences from the design

- The bar has a cell of categories, which the design does not.
- The design has no open list and no open panel: they are made of the components of `@swoosh/ui`.
- Below 1200px the line of the shown products stays above the sort.
