# The editor of an article: plan

MY-1012, after the [design](../specs/2026-12-31-article-editor-design.md). The form follows the
product: the same saving, conflict and leaving.

## Measured first

A production build of the panel in Chromium, a text of 30,000 characters with 20 photos (1920x1280)
and the preview beside it, 59 key presses, the time from a press to the next frame:

| Preview                       | Median | 95% | Worst | CPU four times slower: median, 95%, worst |
| ----------------------------- | ------ | --- | ----- | ----------------------------------------- |
| none                          | 3      | 5   | 12    | 16, 29, 46                                |
| follows by `useDeferredValue` | 35     | 40  | 43    | 112, 282, 322                             |
| waits for a pause of 300 ms   | 4      | 7   | 37    | 13, 32, 49                                |

In milliseconds. The cost is one parse of the whole text, about 30 ms, which a deferred render can
not split. So the preview is drawn after a pause in typing.

On the finished editor, measured the same way: 2, 5, 8 to 11 ms; four times slower: 5 to 9, 14 to
19, 17 to 28 ms. The list of photos that the preview draws has to be the same object between key
presses, or the whole text is parsed on each of them (20, 33, 85 ms, found by this measurement).

## Order of work

Each step starts with its test and is one commit.

1. API: `createArticle` takes `cover`, `photos` and `publish`; `updateArticle` takes `publish`.
2. API: `Article.version`, the journal of creation and change, their words in the panel; one
   migration. `modules/blog/journal/` as in the products.
3. API: `adminArticle` is public.
4. Panel: the conflict moves from `features/products` to `shared/conflict`.
5. Panel: `features/blog/utils` — the photos of a text and their Markdown, the edits of the buttons,
   the values and changes of the form.
6. Panel: the text field: buttons, count, preview, the dialog of a photo, "Write" and "Preview".
7. Panel: `/blog/new` and `/blog/:id`: the form, the cover, saving, publishing, the conflict,
   leaving, a guest and a manager.
8. Panel: "New article" and titles of the list, entries of the journal, lead to these pages.
9. `apps/web/e2e/panel-blog.e2e.spec.ts`: an article with two photos is written and found.
10. Docs that became wrong.

## Choices

- The form is `Form` of `@swoosh/forms`; the buttons, the count and the preview are its content. A
  button reaches the text area by `button.form`.
- A message of the table of photos is a check of the field: a field error is a code, so each line of
  the table takes one of `FIELD_ERROR_CODE`.
- The photos of a saved article are sent only with a changed text: a photo that a script put aside
  of the text is kept.
- The cover is the photo block of `shared/photos` with a limit of one.
- The API keeps `version` optional, as for a product.

## Tests

- API: `tests/integration/blog/`: the one request, `publish` and its entries, a failed photo, an old
  version, a removed photo, a guest.
- Panel: the utils, then `features/blog/components/*/*.spec.tsx`.

## Check

`pnpm verify`, the integration and browser tests, the measurement again on the editor, and by hand
at 1280 and 375 px.
