# Product Photos Plan

**Goal:** photos of products with sizes made in the background. Linear: MY-852. Behavior:
`ai/superpowers/specs/2026-12-23-product-photos-design.md`.

## Files

- `common/images`: bytes in, sizes out, no knowledge of products.
- `common/storage`: `read` and `write` of a whole object.
- `modules/uploads`: `markUnused`, the reverse of `markUsed`, and `readContent`.
- `modules/products`: the table `product_photos`, `product-photos.service.ts` and
  `product-photos.repository.ts`; `photos` in `UpdateProductInput` and in `Product`.
- `packages/shared`: the number of photos and the length of `alt`.
- `sharp` in the API, the version that Next already brings, and its row in the stack. A migration.

## How

- `photos` is part of `updateProduct`: its transaction already locks the row of the product, so two
  edits wait for each other, and there is no new operation.
- A photo is named by its file: `file_id` is unique.
- One job, `sync-photo-sizes { photoId }`, is queued in the transaction that adds or removes a
  photo. It brings the storage in line with the row: a `PENDING` photo gets its sizes, a missing one
  loses them. So the keys are built from the id of the photo, `files/photos/<id>-<width>.webp`, and
  need no list of what was written.
- The job saves the sizes into the row. If the row is gone by then, it removes what it wrote; a try
  that died in between finds no row and removes too.
- A picture that `sharp` refuses is `FAILED` and the job ends; an error of the storage is thrown, so
  the queue tries again.
- `products` reads photos with one query by the ids of its page.

## Tests

The sizes of a picture without a database: widths, no enlargement, orientation, no data of the shot,
a broken picture, too many pixels. On the test database and storage, through GraphQL: attach, order,
replace, remove, a file that cannot be taken, a removal before and during the job, an outage, two
edits at once.

## Check by hand

The built app on its own database: upload, attach, wait, open a size by its address, remove, errors.
