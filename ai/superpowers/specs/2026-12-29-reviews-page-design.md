# Checking reviews in the panel (MY-995)

Date: 2026-12-29 · Status: approved

The second half of stage 10 of the [admin panel](2026-12-27-admin-panel-design.md). The API of
[reviews](2026-12-24-reviews-design.md), [their photos](2026-12-24-review-photos-design.md) and
[their guest](2026-12-28-guest-reviews-design.md) stays as it is; the
[journal](2026-12-29-staff-journal-design.md) gets a section.

## Not doing

An answer of the shop, a change of a buyer's text, a reason of a rejection, a search or filters,
counts on the tabs (the API gives none), a page of one review.

## The page

`/reviews`, in the menu under "Requests". Managers and administrators work here; a guest looks. The
tab and the number of the page are in the address: `?status=published&page=2`. Ten reviews to a
page, the last written or changed by the author first, as the API orders them.

| Tab                   | Shows       | Offers             | With nothing           |
| --------------------- | ----------- | ------------------ | ---------------------- |
| Pending, opened first | `PENDING`   | Publish and Reject | "Nothing to check"     |
| Published             | `PUBLISHED` | Reject             | "No published reviews" |
| Rejected              | `REJECTED`  | Publish            | "No rejected reviews"  |

A decision can be taken back from its new tab, so nothing asks to confirm it.

## One review

A card: the product with a link to its page of the storefront in a new tab, the stars, when it was
written and when changed (only if it was), the name (or "Buyer") and the email of the author, the
text with its line breaks, the photos, the buttons. A long word breaks.

A product that is taken off sale has no page on the storefront: its link leads to "not found".

## Deciding

- The pressed button spins and both ignore further presses until the answer.
- Success: a message "Review published" or "Review rejected", the list is read again and the card
  leaves the tab. The focus goes to the next card, else the one before, else the list.
- The last review of a page after the first: the page before opens. The last of a tab: its text of
  nothing.
- Any other failure: a message with the text of the error; the card stays.

## Changed while it was read

The API answers `version: CHANGED`: nothing happened. The author changed the review, or a photo of
it was processed. The list is read again.

- The review is still on the screen: the card shows it as it is now.
- It is gone from the tab or the page (an edit makes it pending and moves it to the top): "Pending"
  opens on its first page.

In both the card says "This review changed while you read it. Check it again." until the next press
on it, and takes the focus once for each refusal. A person who opened another tab or page before the
answer stays there.

A deleted review answers `NOT_FOUND`: the message, the list is read again and the focus moves as
after a decision.

## Photos

- A ready photo is a small square; a press opens it large in the wide `Dialog`, the whole picture,
  the best copy for the screen. The dialog closes by its button, Escape or a press outside, and the
  focus goes back to the square. There is no step to the next photo.
- Still processed: a square that says so. Under the photos: "A photo is still processed. Publishing
  waits for it." with "Check again", which reads the list anew. "Publish" is off and points to the
  text. "Reject" works.
- Failed: a square that says "Failed", and "The shop does not show a photo that failed." The review
  can be published, without it.
- A link lives an hour. A picture that does not load makes the page read the list again, once for
  each photo until it loads; the new link replaces the old one, an open dialog included. If it still
  does not load, the square says "Not loaded".

## States

Loading: skeletons of cards. Failure: the message with "Try again". Nothing: the text of the tab.
While another tab or page loads, the cards of the last one are not shown: their buttons would act on
the wrong list.

## Guest

`guestReviews`, the same tabs and pages. A card has the product, the stars and the dates. A
published one has the text, the short name and the photos; another says "The author and the text are
hidden from a guest." The buttons are off, with "A guest can not change a review."

## Journal

A new section `REVIEWS`, for managers and administrators, as requests are.

| Entry   | Value                                                              |
| ------- | ------------------------------------------------------------------ |
| action  | `REVIEW_STATUS_CHANGED`                                            |
| subject | the id of the review, named by the product: "Review of Harbor Low" |
| change  | `STATUS`: `PENDING` to `PUBLISHED`                                 |

No text, rating, name, email or photo of the buyer. The entry is written in the transaction of the
decision, with the row of the review locked. A decision that changes no status writes nothing.
Writing, editing and deleting by the buyer writes nothing.

In the panel the subject of an entry leads to the tab of the status that the entry gave.
