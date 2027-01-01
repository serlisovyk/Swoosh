# The data of the shop on the site (MY-1020)

Date: 2027-01-01 · Status: proposed

Part of stage 21 of the [admin panel](2026-12-27-admin-panel-design.md). The data is in the API
since [MY-1019](2026-12-31-shop-data-design.md), the panel changes it in MY-1021. **[author]** marks
a decision of the author, **[proposed]** a choice of this document.

## Intent

The checkout and the page of delivery read the shops and the prices from the API already. The phone,
the email and the addresses in the footer still come from constants, so a change in the panel would
show in one place and not in another.

## Not doing

A map with all shops. The name of the shop, `SHOP_NAME`, stays a constant **[author]**. New data for
search engines: no page has the phone or the address in it today.

## What is read from the API

| Place              | Today                         | After                         |
| ------------------ | ----------------------------- | ----------------------------- |
| The footer         | phone, email, addresses: code | `shopContacts` and `delivery` |
| Contacts           | phone and email: code         | `shopContacts`                |
| About              | phone and email in a sentence | `shopContacts`                |
| Privacy policy     | email in two sentences        | `shopContacts`                |
| Delivery, checkout | `delivery`                    | as today                      |

`SHOP_PHONE`, `SHOP_EMAIL` and `PICKUP_SHOPS` are deleted from `@swoosh/shared`. No second copy of a
phone, an email or a shop is left, tests use values of their own.

- The footer has the addresses of the open shops, the oldest first, as the page of contacts.
- A phone such as `+1 (555) 014-7000` is shown as it was typed, and its link has only the digits and
  the plus: `tel:+15550147000`.
- **A free courier.** When the price or the sum is 0, the page of delivery says "The courier is
  free." Today it would say "costs $0 and is free when your items come to $0".

## How soon a change shows

Within a few minutes, as everything else that the site reads: an answer is kept for a minute
(`cacheLife('minutes')`), then the next visitor still gets the old page and starts the new one.
Measured on a local build: a new shop was on the pages 82 seconds after the change, at the first
look after a minute. A page that a visitor has open keeps its data for up to five minutes more.
**[proposed]**

- _A longer life for the contacts, an hour or a day._ Fewer repeated pages, but the panel would have
  to promise different times for a phone and for a price.
- _The API tells the site to drop its copy at once._ Needs a new address in the site and a secret
  between them. The decision on
  [data of the storefront](../../decisions/2026-12-23-storefront-data.md) leaves it for the day when
  minutes are not enough.

The footer is on every page, so every page is now made again once a minute while it is visited. The
pages stay ready in advance and a visitor does not wait for the API. All pages of one server share
the answer, so the API is asked about once a minute, not once for each page.

## A build takes an old answer

Found while MY-1012 was merged: 16 browser tests failed because a fresh build showed a shop that the
API no longer had. Next keeps the answers of a build in `.next/cache/fetch-cache`, and the next
build takes them from there. Measured: a build made after a change started with the old shop, and
showed the new one only after the first minute of visits. The decision on data of the storefront
says that this cache is not used, which is true for a running site but not for a build.

The request of the server gets `cache: 'no-store'`. **[proposed]** Measured: the build takes the new
shop, and the same pages are ready in advance with the same lifetime. The decision gets a line about
it.

## When the API does not answer

Every page opens, and the site is built without the API, as today. What cannot be read is replaced:

| Place          | What is shown                                                                    |
| -------------- | -------------------------------------------------------------------------------- |
| The footer     | Its place is empty; the link "Contacts" is next to it                            |
| Contacts       | "The phone and the email could not be loaded right now. Please try again later." |
| About          | "… write to us from the contacts page", with a link                              |
| Privacy policy | The same, in both sentences                                                      |
| Shops          | As today                                                                         |

- _The last known phone stays._ It would be kinder, but the site has no such memory: a page that is
  older than a minute is made again, and the failure takes the place of the old data. The same holds
  for the catalog today.
- _A spare phone in the code._ It is the second copy that this task removes.

## Tests

- Each place with data and without: the footer, contacts, about, both sentences of the privacy
  policy. A phone with brackets and its link. Prices with 0 in either of them.
- The size of the storefront stays within its limit.
- Browser: the footer on a page shows the phone and the shops of the API; the pages open at 1280 and
  375 pixels, with axe and Lighthouse as today.
- By hand: a second build after a change of a shop starts with the new one; a build with the API off
  and with it on, and the list of Next shows no page that stopped being ready in advance.
