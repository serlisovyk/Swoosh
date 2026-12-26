# Reviews on the page of a product (MY-914)

The third tab of [the page of a product](2026-12-26-product-page-design.md), "Reviews". What the API
answers: [reviews](2026-12-24-reviews-design.md), [photos](2026-12-24-review-photos-design.md) and
[ratings](2026-12-24-ratings-design.md). What stands under the list, and writing a review:
[leave a review](2026-12-26-leave-review-design.md).

## What a person sees

- Above the list: the mean rating with stars, the number of reviews and a row for each rating from 5
  to 1. The design has no such block: it is small and quiet.
- The order: newest first, highest rating, lowest rating.
- Reviews, 5 on a page: the name ("Buyer" without one), stars, date, the text with its line breaks,
  photos. The text is shown as text, never as HTML.
- A press on a photo opens it large; Escape or the close button brings the focus back. Each photo
  opens alone.
- Pages under the list. The page and the order are not in the address. Another order opens page 1.
- While a page loads, the old one stays and is marked as busy. After a change of page the start of
  the list is in view.

The first page of the newest reviews is in the HTML that the server sends.

## Without data

- No reviews, also a withdrawn product: "No reviews yet", without rating and order.
- The server could not read them: "Reviews could not be loaded." The rest of the page works.
- A page or an order that the browser could not read: the message of the failure and "Try again".
