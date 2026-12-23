# Photos of products

MY-852. What a client of `/graphql` gets.

## Changing

`updateProduct(id, input: { photos: [{ fileId, alt }] })`, for the administrator. `photos` is the
whole new list in its order; the first photo is the main one. A product has at most 10, a new one
has none. An edit without `photos` does not touch them; `[]` removes all.

- `fileId`: the id of a checked file, see [upload](2026-12-23-uploads-design.md). A file of a photo
  that stays keeps the photo and its sizes; a new one adds a photo; one that is left out removes its
  photo. To replace a picture, send another file.
- `alt`: what a person who does not see the picture reads. Trimmed, not empty, at most 200
  characters.

## Reading

`Product.photos` in `product(slug)` and `adminProducts`, in order.

| Field    | What it is                                              |
| -------- | ------------------------------------------------------- |
| `fileId` | the file, to send the photo back in an edit             |
| `alt`    | the description                                         |
| `state`  | `PENDING`, `READY` or `FAILED`                          |
| `sizes`  | empty unless `READY`: `url`, `width`, `height` for each |

A background job makes the sizes: WebP, at most 360, 768 and 1920 pixels wide, never larger than the
original, which can make sizes equal. The orientation of the camera is applied, and all data about
the shot, the place included, is removed.

`FAILED` is a picture that cannot be read or has more than 60 million pixels. It stays in the list
until the administrator removes it, and the product works without its sizes.

While the storage is down the photo stays `PENDING` and the job is tried again, 20 times with up to
an hour between two tries. A photo that is still `PENDING` after that is removed and uploaded again.

## Removal

The file of a removed photo becomes unused and goes with the daily cleanup of files. The made sizes
are removed by a job right away. A photo may be removed at any moment, also while its sizes are
made: nothing of it stays in the storage.

The original is never an address of a photo. It stays readable, with its data, at the address that
`finishUpload` gave the administrator, until it is removed.

## Errors

- A file that does not exist, is not checked or is used already: `NOT_FOUND`, nothing changes.
- More than 10 photos or one file twice: `photos`. A wrong `alt`: `photos.0.alt`.
