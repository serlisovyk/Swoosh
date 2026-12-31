# The list of articles: plan

MY-1011, after the [design](../specs/2026-12-31-article-list-design.md). It follows the categories
section: the same layers in the API, the same parts in the panel.

## Order of work

Each step starts with its test and is one commit.

1. `@swoosh/shared`: `ARTICLE_TOPIC_LABELS`; `BLOG_TOPICS` of the storefront takes its labels from
   there.
2. API: the journal section `ARTICLES`, its three actions, their migration (`pnpm db:generate`) and,
   in the panel, their words and links.
3. API: publishing, withdrawing and deleting lock the row, write the entry in the same transaction
   and write nothing when nothing changes. The date that `publishArticle` keeps is computed in the
   service, so `publish` leaves the repository.
4. API: `adminArticles` is public.
5. `@swoosh/ui`: the icon `newspaper`.
6. Panel: `features/blog`, `pages/blog-page`, the route, the group "Content" of the menu: the list,
   the filter and the pages.
7. Panel: publishing, withdrawing and deletion, each with its question. `warning` of `ConfirmDialog`
   becomes optional: the question about a deletion has no other words.
8. `apps/web/e2e/panel-blog.e2e.spec.ts`; the test shop gets a draft for each of the two screens.
9. Docs that became wrong.

## Choices

- A date sent to a published article that differs from its own is a change, so it is written as
  `ARTICLE_PUBLISHED`.
- After a change the panel reads the list again before the dialog closes: an `Article` of a mutation
  is another entry of the cache than the `ArticlePreview` of the list.
- Focus: the first button of the row, "Publish" or "Withdraw", which stays in every state; after a
  deletion "Delete" of the next row, else of the previous one, else the results.
- The browser test reads only pages of the storefront that nothing has read before, so their cache
  does not matter: the list of the topic after publishing, the article after withdrawing. Each
  screen has a draft of its own topic.

## Tests

- API: `tests/integration/blog/blog-journal.integration.spec.ts`; the access cases in the specs of
  the blog.
- Panel: `features/blog/components/article-list/*.spec.tsx`; the menu, the journal words and links.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px as an
administrator, a manager and a guest.
