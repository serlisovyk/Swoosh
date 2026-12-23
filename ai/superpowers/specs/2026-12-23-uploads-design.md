# Upload of pictures

MY-844. What a client of `/graphql` gets.

## The flow

1. `createUpload(input: { contentType, size })` gives an `Upload`: its `id` and a `url`.
2. The client sends the file to `url` with `PUT`, straight to the storage, within 5 minutes. The
   `Content-Type` header and the length are the ones of the input.
3. `finishUpload(id)` checks the stored file and gives an `UploadedFile`: its `id` and the public
   `url`.

| Operation             | Who   | Answer         |
| --------------------- | ----- | -------------- |
| `createUpload(input)` | admin | `Upload`       |
| `finishUpload(id)`    | admin | `UploadedFile` |

## Fields

- `contentType`: `image/jpeg`, `image/png` or `image/webp`. SVG is not taken.
- `size`: the length of the file in bytes, from 1 to 5 MiB.

## The check

The stored file must have the announced size, and its first bytes must be those of the announced
type. Exactly the bytes that were checked become public: a file that changes during the check is not
published.

A wrong file is only refused. Its upload stays: the right file may be sent to the same link while it
lives, and `finishUpload` called again. What stays wrong is removed with the files that nothing
uses.

The public address leads only to checked files. A link that is used again can not change one.

A second `finishUpload` of a checked file gives the same answer.

## Files that nothing uses

A file that no record of the shop uses is removed with its record after a day, checked or not. The
job runs once a day, so this happens one to two days after `createUpload`.

A feature takes a checked file inside its own transaction. A file can be taken once; one that is not
checked, is being removed or is taken already is refused as `NOT_FOUND`. A feature that drops its
record gives the file back: it is unused again.

## Errors

- A wrong type or size in the input: `VALIDATION_FAILED` with `contentType` or `size`.
- The stored file differs from the input: `VALIDATION_FAILED` with `size: INVALID` or
  `contentType: INVALID`.
- No such upload, or nothing was sent to its link yet: `NOT_FOUND`.
- The file was sent again while it was checked: `CONFLICT`; call `finishUpload` once more.
- An id that is not a UUID: `BAD_REQUEST`.
- A wrong length, type or an expired link: the storage refuses the `PUT` with 403.
