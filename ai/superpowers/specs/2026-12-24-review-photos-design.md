# Photos of reviews

MY-861. What a client of `/graphql` gets. It adds photos to [reviews](2026-12-24-reviews-design.md).

## Sending a photo

1. `createReviewUpload(input: { productId, contentType, size })` gives an `Upload`: `id` and `url`.
2. The client sends the file to `url` with `PUT` within 5 minutes.
3. `finishReviewUpload(id)` checks the file and gives `true`. It gives no address.
4. The id goes into `photoIds` of `createReview` or `updateReview`.

Both operations are for a signed-in user. `createReviewUpload` is for one who may review the product
or already has a review of it.

- JPEG, PNG or WebP, up to 5 MiB, checked as in [upload](2026-12-23-uploads-design.md).
- A review has from 0 to 5 photos.
- An account has at most 10 files that no review uses: asked for, whether sent or not, and those
  removed from a review. The daily cleanup frees a removed one, and after a day one that was never
  used, so a place is free again within two days.
- A file belongs to the account that created it. Only that account can finish it and put it into a
  review. `createUpload` and `finishUpload` stay the administrator's and do not take these files,
  and products and articles do not take them either.

## Changing

`photoIds` is the whole list in its order, part of `input` of `createReview` and `updateReview`.

- Left out: the photos stay. `[]`: all are removed. A new review has none.
- An id of a photo that stays is the `fileId` that `myReview` gave.
- A removed photo cannot be put back: send the picture again.
- A change of photos is a change of the review: it is `PENDING` again and `version` grows.

## Reading

| Type          | Field    | Photos                          |
| ------------- | -------- | ------------------------------- |
| `Review`      | `photos` | only `READY` ones: `sizes`      |
| `OwnReview`   | `photos` | all: `fileId`, `state`, `sizes` |
| `AdminReview` | `photos` | the same as in `OwnReview`      |

`state` is `PENDING`, `READY` or `FAILED`; `sizes` are those of a
[photo of a product](2026-12-23-product-photos-design.md), empty unless `READY`. A buyer writes no
description of a photo: a page words its own.

## Who can see a photo

A review photo has no public address. Every `url` is a signed link that works for 1 hour, given only
to who may see the review: anyone for a published one, its author and the staff (manager,
administrator) for any.

- A stranger gets no link to a photo of a review that is not published, and the storage refuses the
  address without its signature.
- When a published review is edited, rejected or deleted, no new link is given to the public. A link
  that somebody saved works until it expires, at most 1 hour; after a deletion or a removal of the
  photo the file is removed right away.
- A link is new in every answer. A page does not keep it longer than it lives.

## The original

The file as it was sent, with the place of the shot in it, is never given to anyone, the author
included. It is removed as soon as the sizes are made, or the picture is found broken. The sizes
have no data of the shot.

A `PUT` repeated after the file was finished, while the link still works, leaves an object under
`uploads/`, which only the lifecycle rule of the bucket removes. The storage of development has no
such rule.

While the storage is down the photo stays `PENDING`, as a
[photo of a product](2026-12-23-product-photos-design.md) does. One that is still `PENDING` after
the last try is removed by its author and sent again; its original stays in the private bucket until
then.

## Checking

- `publishReview` is refused with `CONFLICT` while a photo of the review is `PENDING`: nobody has
  seen it yet. `rejectReview` is not.
- `version` also grows when a photo becomes `READY` or `FAILED`, so a decision made on a list that
  did not show the photo yet is refused with `version: CHANGED`.
- A `FAILED` photo does not stop publishing. It has no picture and the public never gets it.

## Removal

Deleting a review removes its photos from the storage; an original whose sizes were not made yet
goes with the next daily cleanup. The
[deletion of an account](2026-12-24-account-deletion-design.md) does the same with the photos of its
reviews. No operation removes a product: it is only withdrawn from sale.

## Errors

- Not signed in: `UNAUTHORIZED`.
- `createReviewUpload` without the right: `FORBIDDEN`; an unknown or withdrawn product without a
  review of it: `NOT_FOUND`.
- An 11th unused file: `CONFLICT`.
- `finishReviewUpload` of an unknown file or another account's: `NOT_FOUND`, the same for both. The
  other errors are those of `finishUpload`.
- A file in `photoIds` that is not the author's, not checked or used already: `NOT_FOUND`, nothing
  changes.
- More than 5 ids or one id twice: `VALIDATION_FAILED` with `photoIds`.
