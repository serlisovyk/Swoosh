# Custom order page: design

MY-918. A visitor asks for a pair that the catalog does not have. The operation behind the form:
[individual orders](2026-12-23-individual-orders-design.md).

## The page

`/custom-order` is static: breadcrumbs, the title, an introduction, the conditions of such an order
as a numbered list and a card with the form, under the list on narrow screens. Only the form runs in
the browser.

## The form

Name, phone and email are required, the message is not. With a captcha and a link to the privacy
policy. Before sending, the fields are checked as the API checks them. A pasted phone keeps its
digits only; an empty message is sent as `null`.

For a signed-in buyer the name, the phone and the email are filled in from the account. Until the
session is known a blank box stands in place of the form. A session that cannot be read gives an
empty form.

A refusal keeps what was typed, an error of a field stands under it, and a second press while
sending sends nothing.

After sending, a card of thanks takes the place of the form and is announced. The next visit of the
page shows the form again, without what was typed.
