# Topics of the blog

MY-929. What a client gets: `ai/superpowers/specs/2026-12-23-blog-design.md`.

## Files

All in `apps/api/src/modules/blog`, plus the migration and `schema.graphql`.

- `blog.constants.ts`: `ARTICLE_TOPIC`, the name of the index.
- `blog.tables.ts`: the enum `article_topic`, the column `topic` with the default `ARTICLES`, an
  index on it. The default fills the rows that exist, so one generated migration is enough.
- `blog.types.ts`, `blog.input.ts`: the GraphQL enum, `topic` in the article, its input and the
  input of the lists, `ArticleTopicCount`.
- `blog.repository.ts`, `blog.service.ts`, `blog.utils.ts`, `blog.resolver.ts`: the filter of the
  lists and `articleTopics`.

## Order

1. The topic of an article: the field, the column and the migration.
2. The filter of `articles` and `adminArticles`.
3. `articleTopics`.

Each step starts with its tests in `tests/blog.integration.spec.ts`.

## Check

- `pnpm verify`, `pnpm test:integration`.
- The migration on a database that has an article.
- Requests to a running API, with refused input.
