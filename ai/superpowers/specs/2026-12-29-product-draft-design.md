# A product by id and drafts (MY-1001)

Date: 2026-12-29 · Status: approved

The first task of stage 14 of the [admin panel](2026-12-27-admin-panel-design.md): what the API
gives to the form of a product. It adds to [products](2026-12-23-products-design.md). The form is
MY-1003, the photos MY-1004; each gets a spec of its own. **[proposed]** marks a choice of this
document, the rest is from the task.

## Intent

`createProduct` puts a product on the storefront at once, though its photos can only be added after
that. And the form has nothing to open a product with: `product(slug)` is for buyers and knows an
address, not an id. A new product becomes a draft that nobody buys or finds until it is published.

## Not doing

Publication by a schedule. A look at a draft on the storefront. A way back from published to draft:
a product that was on sale is withdrawn, as today. Two people who edit one product: MY-1003.

## Three states

| State     | How it is stored                            | In the catalog, cart, favorites, sitemap | Its page on the storefront |
| --------- | ------------------------------------------- | ---------------------------------------- | -------------------------- |
| Draft     | `published_at` is null, `is_withdrawn` true | no                                       | "Page not found"           |
| On sale   | `published_at` set, `is_withdrawn` false    | yes                                      | the product                |
| Withdrawn | `published_at` set, `is_withdrawn` true     | no                                       | "No longer on sale"        |

- A draft is also `is_withdrawn`, so the catalog, the cart, the favorites and the reviews, which
  look at that field, need no change and can not forget about drafts. Only `product(slug)` learns
  about them. A check of the database forbids a product on sale without a date of publication.
- `createProduct` always makes a draft. Its input stays the same.
- `updateProduct` with `isWithdrawn: false` publishes: it sets the date if there is none. The date
  stays when the product is withdrawn and put back later.
- `isWithdrawn: true` on a draft changes nothing: it stays a draft.
- A draft holds its slug: a second product can not take it. A category with a draft can not be
  deleted.

### Approaches

- _A date of publication, null for a draft._ Picked. **[proposed]** Articles of the blog work the
  same way, and the date is of use at once, see "Order".
- _Only `isWithdrawn`._ No migration, but the address of a draft would answer "No longer on sale"
  with its name, text and photos before the start of sales. The task forbids that.
- _One status instead of `isWithdrawn`._ The cleanest table, but it rewrites the catalog, the cart,
  the journal, the storefront and the list of MY-1000, which is being built now, for the same
  behavior.

## Order

"Newest" in the catalog goes by the date of publication instead of the date of creation.
**[proposed]** Otherwise a product prepared for two weeks appears behind everything added in these
weeks. The list of the panel stays by creation.

## What may be published

Anything that can be saved, also without photos and without stock. **[proposed]**

- Without stock: the storefront shows "Sold out", as for a pair that ran out.
- Without photos: the storefront shows "No photo", and the demo shop has such a product on purpose.
  The reason for drafts, a product that gets on the site by itself, is gone. The form of MY-1003
  asks before it publishes a product without photos.
- Rejected: a refusal of the API without a photo. It also has to forbid the removal of the last
  photo of a product on sale and needs a rule for a photo that is still processed or has failed.

## The API

| Operation             | Who           | What is new                                                                     |
| --------------------- | ------------- | ------------------------------------------------------------------------------- |
| `adminProduct(id)`    | anyone        | New. One product in any state, with the exact stock and the state of its photos |
| `adminProducts`       | anyone        | A filter `isDraft`: `true` finds only drafts, `false` leaves them out           |
| `product(slug)`       | anyone        | A draft is `NOT_FOUND`                                                          |
| `createProduct`       | administrator | Makes a draft                                                                   |
| `updateProduct`       | administrator | `isWithdrawn: false` publishes a draft                                          |
| `Product.publishedAt` |               | New. When it first went on sale; null for a draft                               |

- `isWithdrawn: true` in the filter of the list still finds everything that is not on sale, drafts
  too. With `isDraft: false` it finds only the withdrawn.
- A guest of the panel may open a draft and see it in the list, as it is with withdrawn products.
  **[proposed]** It means that anyone who asks the API sees drafts. A product has no personal data,
  and a guest should see how the shop is run. Hiding drafts would need a second query for guests.
- `adminProduct` refuses an id that is no UUID with `BAD_REQUEST`, as every operation with an id,
  and an unknown one with `NOT_FOUND`.
- The journal writes a creation and a publication as it does today: "created", then "Taken off sale:
  Yes → No". No new kind of record. **[proposed]**

## Data

One migration: the column, `published_at` equal to `created_at` for every product there is, the
check, an index for "Newest". Every product of today stays on sale or withdrawn as it was.

The demo data and the data of the browser tests publish what they create. A withdrawn demo product
is published first and withdrawn after that, or it would be a draft.

## Limits

- The storefront keeps its pages for some minutes, so a published product appears with that delay,
  as every change of a product does.
- Until MY-1003 the list of the panel calls a draft "Withdrawn".

## Tests

Integration tests: a draft is in none of the catalog, search, filters, favorites, cart, order,
reviews, sitemap and `product(slug)`; publication brings it to all of them with no other step; the
date stays through a withdrawal; the order by publication; `adminProduct` for a guest, a manager and
an administrator, an unknown and a wrong id; the filter `isDraft`; the check of the database.

## Docs that change with it

The spec of products gets a note where it says that a new product is on sale at once and that
`product(slug)` finds any product. The descriptions in the schema.
