# The address of the catalog (MY-890)

The catalog keeps everything it shows in its address: a link opens the same list for another person,
and Back and Forward walk through the lists.

## Address

| Part               | Values                            | Without it |
| ------------------ | --------------------------------- | ---------- |
| `/catalog`         | every product                     |            |
| `/catalog/men`     | `genders: [MEN]`                  |            |
| `/catalog/women`   | `genders: [WOMEN]`                |            |
| `/catalog/kids`    | `genders: [KIDS]`                 |            |
| `/catalog/sale`    | `hasDiscount: true`               |            |
| `/catalog/new`     | `isNew: true`                     |            |
| `/catalog/hits`    | `isHit: true`                     |            |
| `?category=<slug>` | one category, inside the section  | every one  |
| `?page=<n>`        | from 1 to 10000, the API takes it | 1          |
| `?size=<n>`        | 9, 12, 18 or 24 products a page   | 18         |

- Any other section is "Page not found".
- A wrong value, an unknown category slug and a value written twice are dropped: the list opens as
  if they were not there. The links of the page do not carry them on.
- Page 1 and 18 products are never written. A new size goes back to page 1.
- Other parameters are ignored.

## What a person sees

- Breadcrumbs: the shop, then the section when a category is chosen, then the name of the page.
- The heading: the name of the category, else of the section, and the number of products.
- "Shown 18 of 41 products", "Show by" with the four sizes, the grid and the numbers of pages.
- While the list is read: six blank cards.
- No products at all: "No products here yet."
- A page past the last one: "Nothing found" and a link to the first page.
- The API cannot be read: the heading without a number and a message.

## Differences from the design

- The row of filters and the sort select come with MY-892.
- At 360 the sizes stay, under the line of the shown products.
