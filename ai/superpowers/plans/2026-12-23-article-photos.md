# Article Photos Plan

**Goal:** a cover of an article and photos in its text. Linear: MY-856. Behavior:
`ai/superpowers/specs/2026-12-23-blog-design.md`.

## Files

- `modules/photos`, new, moved out of `products`: `PhotosService` with the job that makes and
  removes the sizes, the handling of the files of a changed list, and the addresses of sizes; the
  input and the type of a photo, the enum of its state.
- `modules/products`: uses it, keeps its table and its job name. No change in behavior.
- `modules/blog`: the table `article_photos`, `article-photos.service.ts` and
  `article-photos.repository.ts`; `cover` and `photos` in `UpdateArticleInput` and in the answers.
- `packages/shared`: the number of photos of an article. A migration.

## How

- One table with the mark `is_cover`: the cover and a photo of the text differ in nothing else.
- The cover and the photos of the text are saved as one list, so an edit can move a file between
  them. What the edit does not name comes from the saved rows.
- The update of the article locks its row, so two edits wait for each other.
- `deleteArticle` locks the row, saves an empty list, which gives the files back and queues the
  removal of the sizes, and deletes.
- A list reads the covers with one query by the ids of its page. Only the public queries filter by
  publication, and they read photos of the articles they found.

## Order

1. The sizes of photos move to `modules/photos`; the tests of products stay as they are.
2. The cover, and the files of a deleted article.
3. The photos of the text.
4. Map.

## Tests

On the test database and storage, through GraphQL: set, replace and remove the cover, sizes in both
lists, drafts for a guest, delete beside an article that keeps its files, the list of the text, its
limit, a file used twice, a swap of the cover and a photo of the text, two edits at once, a deletion
during an edit.

## Check by hand

The built app on its own database: upload, attach, publish, open a size, delete, errors.
