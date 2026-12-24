# Reviews of products

MY-859. What a client of `/graphql` gets. A review may have
[photos](2026-12-24-review-photos-design.md), which add to what is said here.

## Operations

| Operation                  | Who                | Answer                            |
| -------------------------- | ------------------ | --------------------------------- |
| `reviews(input)`           | anyone             | a page of published `Review`      |
| `myReview(productId)`      | signed in          | `MyReview`: `canReview`, `review` |
| `createReview(input)`      | a buyer, see below | the new `OwnReview`, `PENDING`    |
| `updateReview(id, input)`  | the author         | the `OwnReview`, `PENDING` again  |
| `deleteReview(id)`         | the author         | `true`                            |
| `adminReviews(input)`      | manager, admin     | a page of `AdminReview`           |
| `publishReview(id, input)` | manager, admin     | the `AdminReview`, `PUBLISHED`    |
| `rejectReview(id, input)`  | manager, admin     | the `AdminReview`, `REJECTED`     |

- `Review`: `id`, `rating`, `text`, `authorName`, `createdAt`. No account and no email.
- `OwnReview`: `id`, `rating`, `text`, `status`, `createdAt`.
- `AdminReview`: `id`, `rating`, `text`, `status`, `version`, `createdAt`, `updatedAt`, `authorName`
  (full), `authorEmail`, `product { id name slug }`.
- `status`: `PENDING`, `PUBLISHED`, `REJECTED`.

## Fields

- `rating`: a whole number from 1 to 5.
- `text`: plain text, trimmed, not empty, at most 2000 characters. Line breaks are kept. A page
  shows it as text: no Markdown, no HTML.
- `createReview` takes `productId`, `rating` and `text`; `updateReview` takes `rating` and `text`,
  both of them.

## Who may write

A signed-in user who has an order of their own with this product in the status `COMPLETED`, and who
has no review of it yet. The product is on sale. Which orders are a person's own, the guest orders
of a confirmed email among them, is said by the
[history of orders](2026-12-24-order-statuses-design.md). The right is checked when the review is
created; what happens to orders later does not touch it, and an edit does not check it again.

`myReview` tells a page what to show:

| Who asks                        | Answer                        | The page shows     |
| ------------------------------- | ----------------------------- | ------------------ |
| a guest                         | `UNAUTHORIZED`                | "sign in"          |
| has a review of the product     | `canReview: false`, review    | the review instead |
| received the product, no review | `canReview: true`, no review  | the form           |
| did not receive it              | `canReview: false`, no review | "buy it first"     |

For a product that is withdrawn from sale or unknown `canReview` is `false`, also for a person who
received it: `createReview` refuses. The author's review of a withdrawn product is still answered.

## Checking

- A new review is `PENDING`. It is seen by its author and by the staff only.
- Every accepted `updateReview` makes it `PENDING` again, also from `REJECTED` and also when nothing
  differs: a published review leaves the open list until it is checked again.
- `publishReview` and `rejectReview` work on a review in any status, so a published one can be taken
  off the page. There is no reason of a rejection.
- `version` starts at 1 and grows by one with every edit of the author. `publishReview` and
  `rejectReview` take the `version` that was read: when the author changed the review since, nothing
  happens and the answer is `version: CHANGED`. The staff read the list again and decide anew. Of
  two decisions of the staff on one version the later one stays.

## The name of the author

The name of the account is copied into the review when it is created and at every edit, so what is
checked is what is shown: a later rename of the account changes no review.

`authorName` of `Review` is made of that copy. Words are what spaces separate, any number of them.

| Name of the account | Shown     |
| ------------------- | --------- |
| `Jane Doe`          | `Jane D.` |
| `  jane   öberg  `  | `jane Ö.` |
| `John Adam Smith`   | `John S.` |
| `Jane`              | `Jane`    |
| no name             | `null`    |

The first word stays as typed, the letter of the last one is a capital. A page shows its own word,
such as "Buyer", for `null`. A person who typed the last name first shows it: the API cannot tell
the words apart.

## The lists

- `reviews`: `productId`, `page`, `pageSize`, `sort`. `NEWEST` (the default) by the date of
  creation, `HIGHEST_RATING`, `LOWEST_RATING`; equal ratings, the newest first. A product with no
  published review, a hidden one and an unknown one give an empty page.
- `adminReviews`: `page`, `pageSize` and an optional `status`; the latest written or edited first.

## Hidden products and removed records

- A product that is withdrawn from sale keeps its reviews: the open list is empty and no new review
  is taken. Its authors still see, edit and delete theirs, and the staff see and check them. Back on
  sale, the published ones show again.
- The [deletion of an account](2026-12-24-account-deletion-design.md) takes its reviews with it.
- No operation removes a product. One removed in the database takes its reviews with it.

## Errors

- A guest on any operation but `reviews`: `UNAUTHORIZED`. A wrong role: `FORBIDDEN`.
- `createReview` for a product that is unknown or withdrawn: `NOT_FOUND`; without a completed order
  with it: `FORBIDDEN`.
- A second review of a product by one account, also one sent at the same moment: `VALIDATION_FAILED`
  with `productId: TAKEN`.
- `updateReview` and `deleteReview` of an unknown review or of another user's: `NOT_FOUND`, the same
  for both.
- `publishReview` and `rejectReview` of an unknown review: `NOT_FOUND`; of a changed one:
  `VALIDATION_FAILED` with `version: CHANGED`.
- A wrong `rating`, `text` or `productId` inside an `input`: `VALIDATION_FAILED` with the field. An
  `id` or a `productId` argument that is not a UUID: `BAD_REQUEST`.

Every operation has the general limit of calls, and none needs a captcha.
