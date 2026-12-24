# Articles of the blog

MY-850, photos from MY-856, topics from MY-929. What a client of `/graphql` gets.

## Operations

| Operation                   | Who    | Answer                          |
| --------------------------- | ------ | ------------------------------- |
| `articles(input)`           | anyone | a page of published previews    |
| `article(slug)`             | anyone | the published `Article`         |
| `articleTopics`             | anyone | every topic with its `count`    |
| `adminArticles(input)`      | admin  | a page of the previews of all   |
| `adminArticle(id)`          | admin  | any `Article`, to read and edit |
| `createArticle(input)`      | admin  | the new `Article`, a draft      |
| `updateArticle(id, input)`  | admin  | the changed `Article`           |
| `publishArticle(id, input)` | admin  | the `Article` with its date     |
| `withdrawArticle(id)`       | admin  | the `Article`, a draft again    |
| `deleteArticle(id)`         | admin  | `true`                          |

A preview, `ArticlePreview`, has `id`, `title`, `slug`, `summary`, `topic`, `publishedAt` and
`cover`; an `Article` also has `text` and `photos`. A page has `items` and `total`, its `input` is
`page`, `pageSize` and an optional `topic`.

## Fields

- `title`: trimmed, not empty, at most 150 characters.
- `slug`: the format and the limit of the slug of a category. The administrator gives it.
- `summary`: trimmed, not empty, at most 300 characters.
- `text`: not blank, at most 30 000 characters.
- `topic`: one `ArticleTopic`: `NEWS`, `ARTICLES`, `TIPS` or `REVIEWS`.

`createArticle` needs all five, also for a draft. `updateArticle` changes only the fields that were
sent; a field sent as `null` is refused, except `cover`. It does not change the date of publication.
A changed slug of a published article makes the old address `NOT_FOUND`: there is no redirect.

## Topics

The topics are the four of the design and cannot be added or renamed; the storefront writes their
labels. An article that existed before them is in `ARTICLES`.

`articleTopics` gives all four, always in the order `NEWS`, `ARTICLES`, `TIPS`, `REVIEWS`, each as
`{ topic, count }`. `count` is the number of published articles, `0` included: a draft and a
scheduled article are not counted. The storefront adds the four up for the list of all.

## Cover and photos of the text

An `ArticlePhoto` is what a photo of a product is: `fileId`, `alt`, `state` and `sizes`, made,
removed and refused the same way, see [photos of products](2026-12-23-product-photos-design.md).

- `cover`: at most one, `null` without it. The lists give it too, whatever its `state`.
- `photos`: the pictures that the text shows, at most 20, in the order in which they were sent.

`updateArticle` changes both, a new article has none. `cover: { fileId, alt }` sets or replaces the
cover, `cover: null` removes it. `photos` is the whole new list, `[]` removes all. An edit without
one of them does not touch it.

A file is used once: it is the cover or a photo of the text, and of one record only. A file in both
answers `cover: TAKEN`, a file of another record `NOT_FOUND`, and nothing changes. One edit can move
a photo between the text and the cover when it sends both; the sizes stay.

The text names a photo by its file: `![description](<fileId>)`. The API does not read the text: it
checks no id and removes no photo that the text no longer names.

`deleteArticle` removes the cover and the photos with the article.

## Draft, scheduled, published

`publishedAt` says all of it: `null` is a draft, a moment that has come is published, a later one is
scheduled. Nothing runs at that moment: the public queries compare the date with the clock of the
app when they are asked.

- The `input` of `publishArticle` is `publishedAt`. Without it, or with `null`, the article is
  published now, and one that is already published keeps its date; with a date that moment is set,
  past or future, from 2000 to 2100. It may be called again, to move the date.
- A client sends a full moment with its zone, as `toISOString()` gives it. A date without a zone is
  read in the zone of the server, and an impossible day, such as `2026-02-31`, becomes another one:
  neither is refused.
- `withdrawArticle` removes the date.

## The lists

- `articles`: the newest publication first.
- `adminArticles`: the newest created first, whatever its state.

With `topic`, both give only the articles of that topic, and `total` counts only them; without it or
with `null`, all.

## The text is Markdown

The API keeps the text and gives it out exactly as it was written; it makes no HTML. The page that
shows it (storefront, and a preview in the admin panel) must:

- show a picture whose address is the `fileId` of a photo in `photos` with the sizes of that photo,
  and skip it while the photo has none or when no photo has that id;
- render Markdown without raw HTML: a tag in the text is shown as text or left out;
- refuse a link or a picture whose address is `javascript:`, and any other scheme that runs code.

## Errors

- No article with this slug or id: `NOT_FOUND`. A draft and a scheduled article answer `article` the
  same way, to an administrator too: a public operation knows no user.
- A slug that exists: `VALIDATION_FAILED` with `slug: TAKEN`.
- A field or a slug of a wrong format, or a date out of range: `VALIDATION_FAILED` with the field.
- More than 20 photos or one file twice in them: `photos`. A wrong `alt`: `cover.alt` or
  `photos.0.alt`.
- An id that is not a UUID, a date that is not one or an unknown topic: `BAD_REQUEST`.
