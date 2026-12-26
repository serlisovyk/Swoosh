# Plan: leave a review (MY-915)

Spec: [leave a review](../specs/2026-12-26-leave-review-design.md).

## Order

1. `ui`: `Dialog` takes `onCloseRequest`: the cross, Escape and the backdrop call it and the window
   stays. `title` takes a node, for the check mark of the sent review. Tests and a story.
2. `ui` and `forms`: `RatingInput` takes `ref`, `onChange`, `onBlur`; `FIELD_TYPE.RATING`.
3. `features/reviews`: `myReview` and `deleteReview` in `queries/`; `MyReview` under the list with
   its states and the own review; the list reads its first page from the cache when it is read
   again.
4. The window: create and edit, the sent state, the questions before closing.
5. Photos: the picker, the checks of files, the three steps of an upload when the form is sent.
6. `ai/map.md` needs nothing; `apps/web/README.md`, `packages/*/README.md` where they list it.

## Check

Specs of each component and hook with a stubbed API, then `pnpm verify`. Real reviews and photos in
a browser are checked by the orchestrator.
