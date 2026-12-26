# Leave a review (MY-915)

What a person does under the [reviews of a product](2026-12-26-product-reviews-design.md). The API:
[reviews](2026-12-24-reviews-design.md) and [photos](2026-12-24-review-photos-design.md).

## Under the reviews, also when there are none

| Who                               | What stands there                               |
| --------------------------------- | ----------------------------------------------- |
| the session or the answer unknown | a blank box                                     |
| a guest                           | a review needs an account; "Sign in" comes back |
| may write                         | the button "Leave a review"                     |
| did not receive the product       | only buyers who received it write reviews       |
| has a review                      | "Your review" instead of the button             |
| the answer could not be read      | nothing                                         |

"Your review": stars, text, photos, date, the state in words ("Waits for the check", "Published",
"Not accepted"), "Edit" and "Delete". The delete asks first. A photo that is not processed yet is a
quiet box. When a published review is edited or deleted, the open list is read again.

## The window

"Leave a review" or "Edit your review": the rating, the text, the photos, the button.

- Rating and text are required; the text has at most 2000 characters.
- Photos: chosen or dropped, several at once, JPEG, PNG or WebP up to 5 MB, at most 5. A file that
  fails this is named with the reason before any request; the others stay.
- Photos are sent with the form, one after another, under a cover "Uploading photos: 1 of 3". A
  photo that failed is marked with its reason and nothing is saved; at the next try only the photos
  that are not sent yet are sent.
- Sent: a check mark, "Review sent", and that the review appears after the check.
- A second review (`productId: TAKEN`) closes the window and shows the own review.
- Closing a changed window asks "Discard the review?" ("Keep writing", "Discard"); an unchanged one
  closes at once; while sending it does not close.
