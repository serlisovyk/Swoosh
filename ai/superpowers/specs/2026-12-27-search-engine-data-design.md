# Data for search engines and link previews

MY-921. A search engine finds every open page under one address, and a shared link shows what it
leads to.

## Open pages

The home page, the catalog, its sections and categories, the pages by number, products, the blog,
its topics and articles, about, contacts, delivery, custom order and privacy.

| What        | A person who reads the head of the page gets                              |
| ----------- | ------------------------------------------------------------------------- |
| Title       | `<page> \| Swoosh Store`; the home page has its own full title            |
| Description | Of the page; a product and an article from their own data                 |
| Picture     | The photo of a product, the cover of an article, else the one of the shop |
| Price       | In the description of the link preview of a product                       |
| Canonical   | One address: without unknown parameters, without `page=1`, in one order   |

## Pages kept out

`noindex, follow`: a search, filters, sorting, a page size, a category inside a section, a page past
the last one, a withdrawn or unknown product, an unknown section or article, the account, the cart,
the checkout, the orders, the payment, the favorites and the sign-in pages.

When the API cannot be read, a page keeps the title and description of the shop and names no
canonical.

## Files

- `/sitemap.xml`: the open pages without numbers, categories, products, blog topics and articles
  with the date of publication. Withdrawn products and drafts are not in it. When the API cannot be
  read, it lists what needs no API, and the answer is not kept.
- `/robots.txt`: everything is allowed, the sitemap is named.

## schema.org

JSON-LD: a product with its price in dollars, availability and rating when it has reviews, not when
withdrawn; an article; the breadcrumbs of an open page.

## Settings

`WEB_URL`, the address of the storefront, is required by its build and server.
