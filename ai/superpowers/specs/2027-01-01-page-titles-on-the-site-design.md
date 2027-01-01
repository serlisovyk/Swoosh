# The titles of the pages on the site (MY-1023)

Date: 2027-01-01 · Status: proposed

Part of stage 22 of the [admin panel](2026-12-27-admin-panel-design.md). The titles are in the API
since [MY-1022](2027-01-01-page-titles-design.md), the panel changes them in MY-1024. **[author]**
marks a decision of the author, **[proposed]** a choice of this document.

## Intent

A title saved in the panel reaches the page, Google and the preview of a link without a release.

## Not doing

The picture of a link. Titles of products, articles and categories. The description of the shop for
pages without one of their own, such as the cart, and in the manifest: it stays in the code, also
when the home page gets another one.

## What is read

One request, `pageTitles`, for all eight pages; its answer is shared by them. For each page:

| The value in the API | What the page has                       |
| -------------------- | --------------------------------------- |
| A text               | That text                               |
| Empty                | The text of `SITE_PAGE_TEXTS`, as today |
| No answer            | The same: the text of the code          |

- The title and the description are looked at apart.
- The name of the shop is added as today: last, and first on the home page. `createPageMetadata`
  stays as it is, so the preview of a link gets the same words.
- `CATALOG` and `BLOG` are for the plain first page. A section, a category, a search and every next
  page keep the titles made from their names.
- **The description of the blog** goes to its topics and next pages too. **[proposed]** They have no
  description of their own and share that of the blog today.
- `<` and quotes are escaped by Next. Measured: `Our <b>"story"</b>` came out as plain text.

## When the API does not answer

Every other reading of the site leaves its place empty and waits for the next visitor. For a title
that way was tried on the page "About us", with the API off, and it does harm: the page is no longer
ready as a whole, and its title and description come at the end of the body and not in `<head>`. The
same happened for a request with the name of Googlebot.

- _The failure is answered inside the cache: no titles, so the texts of the code._ Picked.
  **[proposed]** The title always stands in `<head>`, and the site is built without the API.
- _As the other readings do._ One way for everything, with the harm above.

The price: after a single failure the page shows the text of the code for about a minute, then asks
again. Nobody sees an empty title.

## How soon a change shows

Within a few minutes, as everything else the site reads. Measured on a local build, with a visit
every four seconds:

| What happened                                            | The page changed after |
| -------------------------------------------------------- | ---------------------- |
| A title was saved, on a site built while the API was off | 25 seconds             |
| The API was switched off                                 | 62 seconds             |

Google shows a new title when it visits the page again, which can take days. The panel says so.

## What changes around it

- The six plain pages get `generateMetadata` in place of a constant. They stay ready in advance.
- The decision on [data of the storefront](../../decisions/2026-12-23-storefront-data.md) gets a
  line about titles: why their failure is kept for a minute and that of the others is not.

## Tests

- Each of the eight pages: its own title and description, only one of the two, both empty, the API
  silent. The home page with the name of the shop first.
- A section of the catalog, a search, a next page: the title of the panel is not used. A topic of
  the blog: its own title with the description of the panel.
- Browser: the data of the tests has an own title for one page, and the HTML of that page has it in
  `<head>`, in the title and in the preview of a link.
- By hand: a build with the API off and with it on; the list of Next shows no page that stopped
  being ready in advance; the score of Lighthouse for SEO is not lower.
