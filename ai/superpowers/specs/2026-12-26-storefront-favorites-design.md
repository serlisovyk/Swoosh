# Favorites of the storefront

MY-906. What a visitor sees. The API: [favorites](2026-12-23-favorites-design.md) and the cards by
ids of the [catalog](2026-12-23-catalog-design.md). The look follows the Figma design at 360, 768
and 1920.

## The heart

At the top right of the photo of a card and of the product page. Its name is "Add <name> to
favorites", whether it is on is told by `aria-pressed`. A press changes it at once; a refusal brings
it back and says why in a toast. A product that is no longer on sale has no heart on its page.

## Whose favorites

- A signed-in user: those of the account.
- A guest, and anyone while the session is unknown: a list in the browser, the newest first, at
  most 200. A value that is not a list of ids counts as empty. Other tabs see a change. Where the
  browser blocks its storage, the hearts live until a reload.
- After a sign-in the list of the browser is sent to the account and removed from the browser. A
  failure leaves it for the next load of the site, without a message.

## Header and account

The heart icon shows the number of favorites and its name says it: "Favorites, 3 products". The
number may be larger than the list when a favorite was withdrawn from sale. The account menu has a
line "Favorites".

## `/favorites`

- Open for a guest too. Cards, 12 on a page, `?page=2` in the address.
- A product whose heart is pressed leaves the list. A page past the last one goes to the last one.
- Loading: blank cards. Not reachable: a text and "Try again". Empty: a heart, a text and a way to
  the catalog.
