# One look of the text of an article: plan

MY-1010, after the [design](../specs/2026-12-31-article-text-design.md).

## Order of work

Each step starts with its test and is one commit.

1. `@swoosh/ui`: its tests run as ES modules, as those of `forms`, since `react-markdown` is one.
2. `@swoosh/ui`: `MarkdownText` with its styles, story and tests; `react-markdown` from the catalog;
   the heading levels and their limits.
3. Storefront: the frame of a photo and its image are parted, so the text can frame the image
   itself. The image is the client part.
4. Storefront: `ArticleText` gives `MarkdownText` its link and its picture; the old styles, helpers
   and dependency are removed.
5. Docs: `AGENTS.md`, the README of `ui`, the testing rules, a decision.

## Choices

- `renderLink` gets `{ href, children }` and only an address that is not empty.
- `renderPicture` gets an address that is not empty and gives an element or nothing.

## Tests

- `ui`: `components/markdown-text/markdown-text.spec.tsx`.
- Storefront: `article-text.spec.tsx` keeps the links and the photos.

## Check

`pnpm verify` and the browser tests. By hand: the HTML and the computed styles of an article with
every element, at 1280 and 375px, before and after; `react-markdown` is in no file of the browser;
the size of the scripts.
