# Blog and article of the storefront: design

MY-920. The operations are described in [the design of the articles](2026-12-23-blog-design.md).

## Addresses

| Part             | Values                                   | Without it    |
| ---------------- | ---------------------------------------- | ------------- |
| `/blog`          | the published articles, the newest first |               |
| `?topic=<topic>` | `news`, `articles`, `tips`, `reviews`    | every article |
| `?page=<n>`      | from 1, ten articles on a page           | 1             |
| `/blog/<slug>`   | one article                              |               |

An unknown topic and a wrong number of a page are dropped, as in the catalog. A new topic opens its
first page.

## The list

- Breadcrumbs, "Blog", the cards and the numbers of pages.
- A card is the cover under a dark layer with the topic, the title, "Read more" and the date; the
  whole card leads to the article. Without a cover it is a dark card.
- "Topics": "All articles" with the sum of the four numbers, then the four topics with theirs; the
  chosen one is marked. The topics cannot be read: the list without them.
- The newsletter card: the form of the footer with a light field.
- A phone: the topics are a closed list "Topics" above one card in a row. From 768px: two cards in a
  row, the topics take the place of the second. From 1200px: the topics and the newsletter card are
  a column beside the cards; below that the card stands under the numbers of pages.
- While the articles are read: blank cards.
- No articles: "No articles here yet.", in a topic "No articles in this topic yet."
- A page past the last one: "Nothing found" and a link to the first page.
- The API cannot be read: "The articles could not be loaded."

## The article

- Breadcrumbs: the shop, "Blog", the title. The title, the topic, which leads to its list, the date,
  the cover and the text. The tab is named by the title.
- From 1200px the same column beside it, with the topic of the article marked; below that only the
  newsletter card, under the text.
- A draft, a scheduled and an unknown article are "Page not found".
- The API cannot be read: "The article could not be loaded."

## The text

- Markdown, turned into the page on the server. A tag of HTML in it is shown as text, an address
  that would run code is dropped, a link of it is then plain text. No tables: they need one more
  library.
- `![description](<fileId>)` shows the photo of the article with that file, whole. A missing photo
  and one without copies show nothing.
- The headings of the text begin at level 2, the deeper ones keep their distance.
- A link to another site opens in a new tab.
- Long words and code break to the width of the page.

## Differences from the design

- The cover stands before the text, not after its first paragraph: the text is one document.
- The links "Share" are left out.
