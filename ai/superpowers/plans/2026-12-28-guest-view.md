# Guest view of the admin panel

**Goal:** a visitor looks around the panel without an account and sees nothing personal of a buyer.
Linear: MY-979.

No spec: the behavior is approved in "Stage 3: guest view" of the design of the panel and in "A
guest" of the design of the order page.

## Who is who

- The choice is a mark in `sessionStorage`, kept in memory too, so a browser that blocks its storage
  still opens the view. `shared/session` reads, sets and drops it.
- The root loader decides: a member of the staff drops the mark and the cache of the guest; a buyer
  or a person who is not signed in gets the guest view while the mark is set. A session of the staff
  that ends finds no mark, so it leads to the sign-in.
- With the mark set the sign-in page leads on to `returnTo`, as it does for a signed-in person.
- "Leave" drops the mark, empties the cache and opens the sign-in.

## The same screens

- The gate gives its pages `isGuest` through the context of the outlet; `useIsGuest` reads it.
- The guest requests, `guestOrders` and `guestOrder`, have hooks of their own. The staff ones are
  skipped for a guest.
- A guest order has no personal fields, so `isStaffOrder` asks the data itself. One list cell and
  the blocks of the order page use it.
- The search of a guest sends a number; any other text is ignored, as a wrong value of the address.

## Order of work

1. `localStore` and `sessionStore` move from the storefront to `@swoosh/ui`: the panel needs the
   same, and `@swoosh/shared` has no types of the browser.
2. The mark, the loaders, "View as guest" on the sign-in and on "No access", the bar with "Leave",
   the list of orders.
3. The page of an order for a guest.
4. The line of the privacy page.
5. The decision, the map, the rule of the storage, the README of the panel.

## Tests and check

Panel tests with a stubbed API: each way in and out, no staff request in the view, the search, the
hidden blocks. By hand: the API on a database of my own, the panel in a browser at 1280, 768, 390
and 360, by mouse and keyboard, reading the answers in the network.
