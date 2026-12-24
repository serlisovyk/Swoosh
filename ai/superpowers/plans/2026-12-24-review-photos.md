# Review Photos Plan

**Goal:** buyers add photos to reviews; a stranger cannot open them before the check. Linear:
MY-861. Behavior: `ai/superpowers/specs/2026-12-24-review-photos-design.md`. The choices of the
author are in the task.

## First, on a running SeaweedFS

The plan rests on these; if one fails, stop.

1. `-bucket` creates the two new buckets, also on an existing volume.
2. In the new bucket an unsigned `GET` is refused (the anonymous identity names only
   `swoosh/files/*`), a signed one works, an expired one is refused.
3. A signed `PUT` from `WEB_URL` passes CORS there (`-s3.allowedOrigins` is global by its docs).

## Access

A second bucket, `S3_PRIVATE_BUCKET`, holds everything of review photos. Nothing in it is ever
public; reading is by signed `GET`, signed locally, so lists need no calls to the storage.

| Option                            | Storage setup                       | A saved address after hiding    |
| --------------------------------- | ----------------------------------- | ------------------------------- |
| **Private bucket, signed links**  | SeaweedFS, AWS, R2: one more bucket | works until it expires (1 h)    |
| Private prefix, signed links      | SeaweedFS, AWS; **not R2** (1)      | works until it expires          |
| Copy to public keys on publishing | a private bucket and a public one   | dies when the copy is removed   |
| Public files, unguessable keys    | none                                | works for good, also before (2) |

(1) A custom domain of R2 opens the whole bucket. R2 signs links only on its S3 domain, which is the
`S3_ENDPOINT` we already set. (2) Does not meet «не открывается у постороннего» once the address got
out. Copying adds a job, a state and races between it and the checks. Signed links lose caching by
address; on AWS downloads are paid either way, on R2 they are free.

## Data

- `files`: `owner_id` (nullable, `users`, `on delete set null`, indexed) and `is_private` (false).
  Existing files and those of the staff stay public and without an owner: nothing to backfill. A
  review takes only private files of its author; a product or an article only public ones.
- `review_photos`: `id`, `review_id` (`on delete cascade`), `file_id` (unique), `position`, `state`,
  `sizes`. Index on `review_id`. As `product_photos`; MY-926 removes the objects before it deletes
  an account.
- A new migration, generated again after the rebase.

## Changes

- `common/storage`: the calls take `isPrivate`; `createDownloadUrl`.
- `config`: `S3_PRIVATE_BUCKET`, required (`config.schema`, `AppEnv`, `.env.example`,
  `jest.setup.ts`, README, with CORS `PUT`, the lifecycle rule of `uploads/`, no public access and
  the key's rights in production). `docker-compose.yml`: `swoosh-private`, `swoosh-private-test`.
- `modules/uploads`: an owner for `createUpload`, `finishUpload`, `markUsed`; the limit of 10, the
  count and the insert under `pg_advisory_xact_lock` of the owner, so parallel calls cannot pass it;
  `discard` (a released private file is `REMOVING`, never `READY`, as its original may be gone);
  `removeContent`; the cleanup takes each file from its bucket and `REMOVING` ones at any age.
- `modules/photos`: `registerSizesJob` takes `isPrivate`; for it the job makes sizes only of a
  `PENDING` photo and removes the original after `markReady` or `markFailed` (a repeat only removes
  it); `toPrivateSizes` signs; `exchangeFiles` takes the owner and needs no `alt` from its caller.
  Products and articles pass nothing new and behave as before: their tests stay unchanged.
- `modules/reviews`:
  - `review-photos.repository` and `.service`, as in `products`. `markReady` and `markFailed` also
    raise `version` of the review, in one transaction, the review first, the lock order of an edit.
  - `createReview`, `updateReview`, `deleteReview` become transactions: the review row first, which
    orders two edits and a deletion, then photos. `deleteReview` empties the list, then deletes.
  - `publishReview`: one `UPDATE ... WHERE id AND version AND NOT EXISTS (pending photo)`. A photo
    appears only through an edit, which changes `version`, so no lock is needed.
  - `createReviewUpload`, `finishReviewUpload`: in this module, which knows the right to review.
  - Lists read photos with one query by the review ids of the page.
- `packages/shared`: `REVIEW_PHOTOS_MAX`. `schema.graphql`, `ai/map.md`, a decision
  `2026-12-24-private-review-photos.md` with its line in the index.

## Races

- The review or the photo is removed while the job runs: `markReady` finds no row and the job
  removes the sizes, as today; the original goes with the cleanup.
- An edit while publishing: the `version` condition, as today.
- A job that repeats: it rewrites the same keys, or finds the photo done and removes the original.

## Order

1. The three checks above, storage and config.
2. Owner and private files in `uploads`.
3. Private sizes in `photos`.
4. The table, sending and changing photos, deletion.
5. Reading and publishing. Then schema file, decision, map, README.

## Tests

On the test database and storage, through GraphQL.

- A picture with GPS data (`createCameraPicture`; assert the source has it): every size, fetched by
  its link, has no EXIF, XMP or orientation; the original is in neither bucket.
- A stranger: no link in `reviews` before publishing, after an edit, after a rejection; a size
  address without its signature is refused; a link with a short life is refused after it.
- Another account's file: `finishReviewUpload` and `photoIds` refuse; the administrator cannot put a
  review file into a product or finish it with `finishUpload`.
- Limits: 6 ids, a repeated id, the 11th file, also sent at once; upload without a purchase.
- State: a change of photos sets `PENDING` and `version`; publishing with a `PENDING` photo; an old
  `version` after the job; a `FAILED` photo.
- Removal: from the list, with the review; during the job; the job run twice.

By hand: the API on port 4101 with its own database, a real `PUT` and each link in a browser. Not
checked: AWS S3 and R2.
