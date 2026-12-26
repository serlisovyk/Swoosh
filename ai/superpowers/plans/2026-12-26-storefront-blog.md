# Blog and article of the storefront (MY-920)

[Spec](../specs/2026-12-26-storefront-blog-design.md).

## Choices

- A feature `blog` with `ArticleCard` in its root, for the home page (MY-898).
- `api/`: `getArticles`, `getArticle`, `getArticleTopics`, cached for minutes; an unknown article is
  `notFound()`, as a product.
- `react-markdown` in a server component; its pictures are a client component with the loader of
  `next/image` over the ready copies, as the photos of products.
- `Badge` of `ui` gets the light look of the topic.
- `features/newsletter` gets `NewsletterCard`: the same form with a light field.

## Order

1. `Badge`: the look `frost`.
2. The queries, `api/`, the address and the topics, with their tests.
3. `ArticleCard`, the list, `/blog`.
4. `NewsletterCard`.
5. `react-markdown`, the text, the article, `/blog/[slug]`.
6. `ai/map.md`, `apps/web/README.md`, `AGENTS.md`.

## Tests

- The address: topic and page read and written. The topics: the sum and the mark.
- The card; the states of the list; the light newsletter card.
- The text: headings, a picture by its file, a missing one, HTML, a `javascript:` link, an outer
  link.
- The article: not found, not loaded, the tab title.

## Check

`pnpm verify`; the built site and the API on 3122 and 4122: the pages have their content in the HTML
and `react-markdown` is in no chunk of the browser.
