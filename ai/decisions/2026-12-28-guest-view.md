# A visitor looks around the admin panel as a guest, without an account

Date: 2026-12-28 · Status: accepted, built

## Context

The panel is a part of the portfolio, so a visitor may look inside. Buyers' data must stay with the
staff. This changes [the closed pages](2026-12-23-front-end-access.md): the panel is no longer
closed to guests, its changes and personal data are.

## Decision

- "View as guest" on the sign-in and on "No access" makes no account and no session. The choice
  lives in the tab of the browser until "Leave", or until a member of the staff is signed in.
- A guest reads through requests of their own, `guestOrders` and `guestOrder`. Their types have no
  personal fields, so a hidden value is never sent. The screens are those of the staff.
- A later section with personal data gets such a request too. No change is ever open to a guest.
- A section without personal data opens its own query to everyone, as
  [products](../superpowers/specs/2026-12-29-admin-products-search-design.md) do.

Rejected:

- One request that hides fields from everyone but the staff: a session of the staff that ended would
  show "Hidden" instead of asking to sign in, and one forgotten field would be open to the world.
- A shared account with the role of a guest: the session is one for both sites, so it would sign the
  visitor in to the storefront and replace the session of a buyer.

## Consequences

- A section with personal data costs a second request in the API.
- The sign-in of a tab in the guest view leads into the view: "Leave" opens the form.
- A signed-in buyer may look around too; "Leave" returns them to "No access".
