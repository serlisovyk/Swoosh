# Guest Reviews Plan

**Goal:** `guestReviews`, open to anyone. Linear: MY-994. Behavior:
`ai/superpowers/specs/2026-12-28-guest-reviews-design.md`.

## Shape

- `reviews.service.ts` is at the limit of lines: `findPage`, `moderate` and `loadAdminReviews` move
  to `review-moderation.service.ts`.
- `GuestReview` picks its fields from `AdminReview`, `GuestReviewContent` from `Review`, so a new
  field stays closed until it is named. `GuestReviewsInput` extends `AdminReviewsInput`.
- Both lists call `ReviewsRepository.findPage`. For a guest the published rows go through
  `ReviewPhotosService.findPublished` and `toReviews`; `toGuestReviews` puts them into `published`.

## Order

1. `refactor:` the move; the tests stay as they are.
2. `feat:` the test, then the query, the types, `GUEST_REVIEWS_LIMIT` and `schema.graphql`.
3. `docs:` the README or the map, where the change made them wrong.

## Tests

`apps/api/tests/integration/catalog/reviews/review-guest.integration.spec.ts`: every field of the
answer, taken from the schema, holds no email, full name, hidden text or link to a hidden photo; no
link is signed for a hidden review; a published one equals its answer in `reviews`; an edited one
loses its text; the status filter, the order and the page; who may call; `adminReviews` still
refuses a guest; the limit.

## Check

The commands of "Checks" in `AGENTS.md` (`test:e2e` can not run on this computer), database tests by
`itest.sh 994`, and the query by hand on a running server, errors included.
