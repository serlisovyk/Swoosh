# Articles of the blog

MY-850. What a client of `/graphql` gets.

## Operations

| Operation                   | Who    | Answer                          |
| --------------------------- | ------ | ------------------------------- |
| `articles(input)`           | anyone | a page of published previews    |
| `article(slug)`             | anyone | the published `Article`         |
| `adminArticles(input)`      | admin  | a page of the previews of all   |
| `adminArticle(id)`          | admin  | any `Article`, to read and edit |
| `createArticle(input)`      | admin  | the new `Article`, a draft      |
| `updateArticle(id, input)`  | admin  | the changed `Article`           |
| `publishArticle(id, input)` | admin  | the `Article` with its date     |
| `withdrawArticle(id)`       | admin  | the `Article`, a draft again    |
| `deleteArticle(id)`         | admin  | `true`                          |

A preview, `ArticlePreview`, has `id`, `title`, `slug`, `summary` and `publishedAt`; an `Article`
also has `text`. A page has `items` and `total`, its `input` is `page` and `pageSize`.

## Fields

- `title`: trimmed, not empty, at most 150 characters.
- `slug`: the format and the limit of the slug of a category. The administrator gives it.
- `summary`: trimmed, not empty, at most 300 characters.
- `text`: not blank, at most 30 000 characters.

`createArticle` needs all four, also for a draft. `updateArticle` changes only the fields that were
sent; a field sent as `null` is refused. It does not change the date of publication. A changed slug
of a published article makes the old address `NOT_FOUND`: there is no redirect.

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

## The text is Markdown

The API keeps the text and gives it out exactly as it was written; it makes no HTML. The page that
shows it (storefront, and a preview in the admin panel) must:

- render Markdown without raw HTML: a tag in the text is shown as text or left out;
- refuse a link or a picture whose address is `javascript:`, and any other scheme that runs code.

## Errors

- No article with this slug or id: `NOT_FOUND`. A draft and a scheduled article answer `article` the
  same way, to an administrator too: a public operation knows no user.
- A slug that exists: `VALIDATION_FAILED` with `slug: TAKEN`.
- A field or a slug of a wrong format, or a date out of range: `VALIDATION_FAILED` with the field.
- An id that is not a UUID or a date that is not one: `BAD_REQUEST`.
