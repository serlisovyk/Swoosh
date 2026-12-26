# Newsletter form in the footer: design

MY-919. The operation is described in
[the design of the newsletter](2026-12-23-newsletter-design.md), except for the captcha: the form
sends none.

## What a visitor sees

- The block "Newsletter" of the footer: a box with a thin border, the email on the left with the
  placeholder "Email", a thin line, the orange button "Subscribe" on the right. Under it, small and
  grey, "By subscribing you agree to the privacy policy", with the link.
- At 768 px the line stands to the right of the box; on a phone and at 1200 px and wider, under it.
- A missing or wrong address is named under the box, before anything is sent.
- After sending, "Thank you for subscribing!" takes the place of the form until the page is loaded
  again. An address that is already there gets the same answer. No letter is promised.
- A refusal of the API, too many tries or no connection is told under the box in the words of the
  other forms, and the address stays.
- The global error page has no block: it stands outside the connection to the API.
