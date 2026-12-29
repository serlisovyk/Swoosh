# Checking reviews in the panel (MY-995): plan

Spec: [reviews page](../specs/2026-12-29-reviews-page-design.md). Test first, each commit with its
tests. No new library, no new operation of the API.

## API

- `platform/journal`: `REVIEWS`, `REVIEW_STATUS_CHANGED` in the enums with descriptions, the section
  of the action, the sections of a manager. Migration `review-journal` by `pnpm db:generate`.
- `catalog/reviews`: `moderate` takes the author and runs in a transaction: lock the row, check the
  version, set the status (still refused while a photo is pending), add the entry when the status
  changed. `findVersion` goes.
- `apps/api/schema.graphql` by `pnpm schema:write`.
- Test: `tests/integration/catalog/reviews/reviews-journal.integration.spec.ts`.
- `apps/admin`, `features/journal`: the labels of the section, the action and the three statuses
  (`REVIEW_STATUS_LABELS` of the feature), the manager's sections, the link of a subject.

## Panel

`apps/admin/src/features/reviews`, as `features/orders`:

- `graphql/`: `admin-reviews`, `guest-reviews`, `publish-review`, `reject-review`.
- `queries/`: one hook for each request.
- `hooks/`: `use-reviews-address` (tab, page), `use-reviews-page` (staff or guest, as one shape),
  `use-review-decision`, `use-changed-review` (the card that changed), `use-photo-reload`.
- `utils/`: the address and the input, the card of a review of staff and guest, the failure.
- `components/`: `review-list`, `review-card`, `review-actions`, `review-action-button`,
  `review-photos`, `review-photo`, `review-skeleton`.
- `pages/reviews-page`, the route, the menu, `ROUTES.REVIEWS`.
- Test helpers in `src/tests/utils/reviews.utils.ts`.

## Commits

1. `feat: list reviews in the panel`: tabs, cards, states, pages.
2. `feat: record checks of reviews in the journal`, with the texts of the panel.
3. `feat: publish and reject reviews in the panel`, changed reviews included.
4. `feat: show photos of reviews in the panel`.
5. `feat: show reviews to a guest of the panel`.
6. `docs:` map, rules of the journal, README of the panel, status of the spec.
7. `test:` the browser test of the section, with waiting reviews in the test shop.

## Check

- `pnpm verify`, `pnpm test:integration`, `pnpm test:e2e` with `e2e/panel-reviews.e2e.spec.ts`.
- The browser on an own database and API: five widths, mouse and keyboard, axe, the cases of the
  spec; the answers of `reviews` and the rating of the product after a decision.
