# Contacts page: design

MY-917. A visitor finds a shop and asks the shop a question. The operation behind the form:
[contact requests](2026-12-23-contact-requests-design.md).

## The shops

The page is static, and its shops are cached for minutes. A tab for each shop, named by the shop,
holds its address with the opening hours under it, the phone and the email of the shop as links, the
social networks of the footer and a map.

When the shops cannot be read, the page says so and still shows the phone, the email, the networks
and the form.

## The map

A drawn picture without names, one for all shops, with a pin and the address over it. No script and
no key of a map service: the picture is a link that opens a search for the address on an outside map
in a new tab.

## The form

Name, email and message, all required, with a captcha and a link to the privacy policy. Before
sending, the fields are checked as the API checks them. A refusal keeps what was typed, an error of
a field stands under it, and a second press while sending sends nothing.

After sending, a card of thanks takes the place of the form and is announced. The next visit of the
page shows an empty form.
