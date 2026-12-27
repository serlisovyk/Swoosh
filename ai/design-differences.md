# Differences from the design

Where the storefront differs from its design on purpose. Reasons are in `ai/decisions/` and
`ai/superpowers/specs/`.

## Everywhere

- English texts, prices in dollars, IBM Plex Sans instead of the font of the design.
- The logo is drawn with one letter.
- Icons come from Lucide, so they are not the drawn ones: the empty cart and favorites have no sad
  face.
- Contrast: a darker orange badge, darker small orange and grey texts, and `#fafafa` in place of
  `#f9f9f9` behind them, as the decision on the UI package says.
- Errors of a form stand under their fields, not in a list above it; no asterisk on optional fields.
- States the design does not draw (loading, errors, not found, windows) use the same components.
- The header menu holds what the shop has: its categories and collections.
- The footer says that this is a demo, names the author and has its own set of social networks.

## Delivery and payment

- Delivery is a courier or a pickup from a shop, without a delivery service and its map.
- Online payment is Stripe Checkout in test mode.
- The map of the contacts page is a drawn picture; a click opens the address in Google Maps.

## Home

- The dark banner names no model and no price, and no white sign stands behind the shoe.
- Cards have no bag button, a size is needed first, and no dashes to switch photos.
- A row of cards or articles is cut at the edge of the content column, not of the window.
- The text about the shop is not folded.
- The first screen is not a slider: a visitor picks a color, and the shoe and the background change.

## Catalog, search and product

- The filter bar has a cell of categories; open lists and the filter panel are not drawn.
- Below 1200 px the line of shown products stays above the sort.
- The search field has no visible label and keeps the query.
- The old price is grey, a color has a ring, and a sold out pair says so.
- The size table has a row per size at every width.
- There is no "Warranty" row.
- Similar products are one row from 360 px, with "View all" and no cart button.
- Reviews have a summary of the ratings.

## Account, orders and sign-in

- No last name in the profile, no name in the address; both forms have "Cancel".
- The email is changed in a panel of its own, and the account can be deleted.
- Sign in takes an email, not a login, without "Remember me" and social networks; a name is
  optional.
- A line of an order names its color and size, a date has no time, a recipient has the comment.
- A canceled order tells its reason under the status.

## Blog and information pages

- The cover of an article stands before its text, and there are no "Share" links.
- The latest articles of the design are not on the information pages.
- The 404 page has no picture yet.
