# The rules of a photo file in shared (MY-1002)

No spec: the behavior does not change. The review form takes and refuses the same files with the
same texts, and the API takes the same types. The panel starts to use the check in MY-1004.

## Shared

- `types/photo.types.ts`: `PhotoFile` (`type`, `size`), which a browser `File` satisfies, and
  `PhotoLimit` (`owner`, `max`). The owner is the words that start «a review has at most 5 photos».
- `constants/photo.constants.ts`: the texts of a refusal and `IMAGE_TYPE`.
- `constants/format.constants.ts`: `BYTES_IN_MEGABYTE`, for the text of the check and for the hint
  of the storefront.
- `utils/photo-file/`: `checkPhotoFile(file, photoCount, limit)`, which gives a text or nothing,
  with its spec and `index.ts`.

## Storefront

`features/reviews`: `addPhotoFiles` calls the shared check with `REVIEW_PHOTO_LIMIT`; the input
takes its `accept` from `IMAGE_TYPE`. `validation/photo-file.validation.ts`, `PHOTO_FILE_REFUSALS`
and `REVIEW_PHOTO_TYPES` are removed.

## API

`IMAGE_TYPE` leaves `modules/platform/uploads`; its users take it from `@swoosh/shared`. The
signatures of files stay in the API.

## Order

1. The check in shared, test first.
2. The storefront, then the removal of its old check.
3. The list of types of the API.
4. Docs: the README of shared and its line in `ai/map.md`.

## Checks

The specs of the review window stay as they are and prove the texts. All checks of `AGENTS.md`, with
the integration and browser tests; the sizes of `pnpm size` against `main`. The review form in the
browser at 1440 and 375 px: a good photo, a wrong type, an empty file, one that is too big, one too
many.
