# Header, footer and cookie notice

Every page of the storefront has them. The look follows the Figma design at 360, 768 and 1920.

## Header

| Width     | What is in it                                                          |
| --------- | ---------------------------------------------------------------------- |
| from 360  | Catalog as an icon, the logo, favorites, cart                          |
| from 768  | the logo, Catalog, account, search, favorites, cart                    |
| from 1200 | a row of page links and "Sign in / Register"; the logo, the five links |
|           | of the catalog, search, favorites, cart                                |

- The logo leads home. Every icon is a link with a name.
- Catalog stands where the button of the menu will be. Until then it is a link to the catalog.
- No counters on favorites and cart.

## Footer

- The logo, the social networks, the addresses of the two shops, a phone and an email.
- Three columns of links: open from 768, three closed sections below it.
- A title and a line of the newsletter; the form is not there yet.
- A bottom line with the year, the shop and the privacy policy.
- Under it, on every page: "Serhii Lisovyk · 2026" with the icon of GitHub, which leads to the
  repository, and below "This is a demo project, not a real shop. Orders are not delivered and no
  money is taken." The design does not have this part.

## Current section

A link to the page that is open, or to the section it lies in, is underlined or inverted and has
`aria-current`: `page` for the page itself, `true` for a page inside it.

## Cookie notice

- It lies over the bottom of the page: a title, a text, a link to the privacy policy, one button.
- After the button it is gone, also after a reload.
- The server does not render it, so who closed it never sees it flash.
- When the storage of the browser can not be read or written, the notice is shown and can still be
  closed for this visit.
