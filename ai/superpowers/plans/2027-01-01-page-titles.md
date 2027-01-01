# The titles and the descriptions of the pages: plan

MY-1022, after the [design](../specs/2027-01-01-page-titles-design.md). The module follows the data
of the shop: a locked row, a change and its journal entry in one transaction.

## Order of work

Each step starts with its test and is one commit.

1. `@swoosh/shared`: `SITE_PAGE`, the texts of the eight pages, `SHOP_DESCRIPTION` and the two
   limits. The storefront reads the texts from there.
2. API: `ONE_LINE_PATTERN` moves from the shop to `common/validation`.
3. API: `modules/platform/page-titles`, its migration, the action of the journal and the schema; the
   words for the action in the panel.
4. Docs that became wrong.

## Choices

- The journal takes a uuid as its subject and the key of `page_titles` is the page, so the table has
  an `id` of its own too.
- The order of `pageTitles` is the order of the values of the enum `site_page`.
- `SHOP_DESCRIPTION` stays a constant of its own: the layout and the manifest describe the shop, and
  the home page takes the same text.
- The journal writes an empty text as no value: "Title: nothing → Delivery".
- The texts of `CATALOG` are for the address `/catalog` alone; of `BLOG`, the title is for `/blog`
  alone and the description stays on every list of the blog, as today.

## Tests

- API: `tests/integration/platform/page-titles`.
- Storefront: the specs of the metadata of the catalog and the blog; the titles and descriptions of
  the pages are saved before the change and compared after it.

## Check

`pnpm verify`, the integration and browser tests.
