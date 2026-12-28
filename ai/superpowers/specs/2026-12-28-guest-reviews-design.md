# Reviews for a guest of the admin panel (MY-994)

Date: 2026-12-28 · Status: approved

What a client of `/graphql` gets. It adds to [reviews](2026-12-24-reviews-design.md),
[their photos](2026-12-24-review-photos-design.md) and the guest view of the
[panel](2026-12-27-admin-panel-design.md). The author decided on 2026-12-28: a guest sees all
reviews; one that is not published shows only its status, rating, product and date.

## The query

`guestReviews(input)` is open to anyone, a signed-in buyer or staff included.

| Part   | `guestReviews`                                        | Same as        |
| ------ | ----------------------------------------------------- | -------------- |
| input  | `page`, `pageSize`, optional `status`                 | `adminReviews` |
| order  | the latest written or changed by the author first     | `adminReviews` |
| answer | `total`, `items` of `GuestReview`                     | `adminReviews` |
| limit  | 30 calls a minute, also for the server of the website | `guestOrders`  |

`adminReviews` stays closed to guests.

## The answer

| `GuestReview` | What it is                                                              |
| ------------- | ----------------------------------------------------------------------- |
| `id`          | the UUID of the review; no operation open to a guest takes it           |
| `rating`      | 1 to 5                                                                  |
| `status`      | `PENDING`, `PUBLISHED`, `REJECTED`                                      |
| `createdAt`   | when it was first written                                               |
| `updatedAt`   | when the author last wrote or changed it                                |
| `product`     | `id`, `name`, `slug`, also of a product withdrawn from sale             |
| `published`   | `text`, `authorName`, `photos`; `null` unless the status is `PUBLISHED` |

`published` holds what `reviews` shows of the review: the short name (`Jane D.`, `null` without a
name) and the ready photos by signed links.

## What keeps the hidden from getting out

- The type has no email, full name, `version` or `fileId`: they can not be asked for.
- Text, name and photos exist only inside `published`: all of them or none.
- `published` is made of published rows by the same steps as `reviews`. Their photos are read by the
  query that takes published reviews only, so a photo of any other review is neither read nor
  signed.

## An edited published review

An edit replaces the text and makes the review `PENDING`: the old text is stored nowhere. The guest
gets `published: null`, the new rating and the new `updatedAt`. It comes back when the staff publish
it again. A link to a photo given before works until it expires, at most an hour.

## Data

No migration and no new index. With a `status` the page is read by the index of `adminReviews`;
without one the table is sorted whole, as `adminReviews` does today, which is enough for a shop of
this size.

[Private photos](../../decisions/2026-12-24-private-review-photos.md) do not change: a guest gets
links only to photos of published reviews, which `reviews` already gives to anyone.

## Errors

`VALIDATION_FAILED` with the field for a wrong `page` or `pageSize`; an unknown field or value of
`status` is refused by the schema; `TOO_MANY_REQUESTS` over the limit.
