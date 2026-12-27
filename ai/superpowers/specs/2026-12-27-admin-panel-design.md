# Admin panel: design

Date: 2026-12-27 · Status: draft, waits for the author

The whole panel in stages, and the first three stages in detail. Every later stage gets a spec of
its own before its code. Marks: **[author]** is a decision the author made on 2026-12-27.
**[proposed]** is Claude's call; approving this document confirms it.

## Intent

The storefront and the API are built, but the shop can be run only by requests written by hand. The
panel lets the owner and the staff they hire run it: orders, requests from the forms, products, the
blog. It is a part of the portfolio too, so a visitor may look inside without an account.

## Goals

- Everything the staff does with the shop is done in the panel, without scripts.
- A visitor sees the real panel with the real data, and nothing personal of a buyer. **[author]**
- One table and one set of forms serve every section. **[author]**

## Not doing

- Upload of the logo and the favicon, change of the shop name.
- A page builder. Roles of one's own and a table of permissions.
- Orders made by hand, a change of what was ordered, partial refunds.
- Letters to all subscribers. Articles published on a schedule.
- Import, `.xlsx` files, actions on many rows at once.
- Statistics of visits and conversion.

## Anti-goals

- A menu with sections that do not work yet.
- Personal data that the screen hides but the API still sends.
- A table that grows settings no section uses.

## Constraints

- What is already decided stays: [Vite](../../decisions/2026-12-22-admin-on-vite.md),
  [routes as an object](../../decisions/2026-12-23-react-router.md),
  [the check of access](../../decisions/2026-12-23-front-end-access.md),
  [features](../../decisions/2026-12-26-front-end-structure.md),
  [no state manager](../../decisions/2026-12-23-no-state-manager.md),
  [own components](../../decisions/2026-12-23-own-components.md).
- React Router is version 8. **[author]**
- Texts are in English, prices in dollars.
- The part of reading an API error that knows nothing about Apollo (codes, texts, the shape of the
  answer) moves to `@swoosh/shared`. The client and what is built around it stay in `shared/apollo`
  of each app, as the decision on features says. No new package. **[proposed]**

## Stages

A stage is one to three tasks. The order is the order of work. **[author]** for what is in the list,
**[proposed]** for how it is divided.

| #   | Stage                 | What it brings                                                                               |
| --- | --------------------- | -------------------------------------------------------------------------------------------- |
|     | **Base**              |                                                                                              |
| 1   | Sign-in and shell     | Sign-in, "no access" for a buyer, the menu, the view for a phone                             |
| 2   | List of orders        | The shared table: search, filters, sorting, pages                                            |
| 3   | Guest view            | "View as guest", requests of the API without personal data                                   |
| 4   | Publication           | The panel at `admin.swoosh.serlisovyk.dev`; needs the API at its address (MY-949)            |
|     | **Orders**            |                                                                                              |
| 5   | Order page            | What was bought, the buyer, delivery, payment; a note of the staff; a print view             |
| 6   | Actions with an order | Complete, cancel with a reason in the letter, refund, check of refunds Stripe did not report |
| 7   | Sending               | A status "Sent" or "Ready for pickup": API, letter, storefront                               |
| 8   | Journal               | Who changed what and when; each later section adds its own actions                           |
|     | **Requests**          |                                                                                              |
| 9   | Leads                 | Custom orders and contact messages: status, note                                             |
| 10  | Reviews               | Publish or reject                                                                            |
| 11  | Notifications         | A bell with a counter and a link to the event; asks the API once a minute                    |
|     | **Catalog**           |                                                                                              |
| 12  | Categories            | List, creation, change                                                                       |
| 13  | List of products      | Search, filters, stock changed in the list                                                   |
| 14  | Form of a product     | Creation, change, draft, copy, photos, print view, warning about an unsaved form             |
|     | **Tools**             |                                                                                              |
| 15  | Search everywhere     | A button at the top and Ctrl+K: orders, leads, products; later sections join                 |
| 16  | CSV                   | Orders and products with the filters of the list                                             |
|     | **Content**           |                                                                                              |
| 17  | Blog                  | List, Markdown with a preview, publish and withdraw                                          |
|     | **People**            |                                                                                              |
| 18  | Promo codes           | List, creation, switching off                                                                |
| 19  | Staff                 | A form with a name, an email and a role; the person sets the password by a letter            |
| 20  | Buyers, subscribers   | The page of a buyer with their orders; subscribers with CSV                                  |
|     | **Settings**          |                                                                                              |
| 21  | Shop details          | Phone, email, shops with hours, price of delivery                                            |
| 22  | Page titles           | Title and description of the eight fixed pages                                               |
|     | **Home**              |                                                                                              |
| 23  | Home                  | Charts of orders, revenue and leads; what needs attention                                    |

Left for later on purpose: the form of a product as one page or as steps is chosen before stage 14;
a library for charts before stage 23.

## Look

A light menu on the left, the content on the right; an order opens on its own page. **[author]**

```
+----------------+---------------------------------------------------------------+
| Swoosh         |  Orders                                                       |
|                |  All 214   Processing 12   Completed 183   Cancelled 19       |
| Sales          |  [ Number, name, email or phone ]  [Payment v] [Delivery v]   |
| | Orders       |                                                               |
|                |  Order v     Pairs             Customer  Delivery  ...  Total |
|                |  10214       [#] Harbor Low    Anna S.   Courier        $139  |
|                |  Dec 27      White             anna@..                        |
|                |                                                               |
| Shop owner     |  1 to 20 of 214                          < 1 2 3 ... 11 >     |
| Log out        |                                                               |
+----------------+---------------------------------------------------------------+
```

- The menu is 236px wide on the color `frost`. The open section is white with an orange bar at its
  left.
- Colors, the font and controls come from `@swoosh/ui`. The panel has no palette of its own.
- Below 1024px the menu is a drawer behind a button at the top. Below 768px a row of the table is a
  card with the same facts, and sorting is a select above the list. **[proposed]**

## Stage 1: sign-in and shell

The root `loader` asks for `me` before any page inside:

| Answer             | What opens                                               |
| ------------------ | -------------------------------------------------------- |
| manager or admin   | the page asked for                                       |
| `UNAUTHORIZED`     | `/sign-in?returnTo=<the page asked for>`                 |
| a buyer            | "No access": the email of the account, "Log out"         |
| any other, or none | "The shop cannot be reached" with a retry; nobody is out |

- `/sign-in` has an email, a password and the captcha, as in the storefront, and the same errors.
  There is no registration. "Forgot password?" leads to the page of the storefront. After the
  sign-in the person goes to `returnTo`, which must be a path inside the panel, or to the start.
- A buyer who signs in there stays signed in and gets "No access".
- The menu shows only sections that are built and that the role may open. At the bottom are the name
  or the email, the role and "Log out". "Log out" also signs out of the storefront: the session is
  one.
- When a request answers `UNAUTHORIZED` later, the cache is emptied, a toast says that the session
  has ended, and the sign-in opens with `returnTo`.
- `/` leads to `/orders` until stage 23. In this stage that page has only its title: the panel is
  not published before stage 4.
- An unknown address says "Page not found" inside the shell.

## Stage 2: list of orders

### The page

| Column   | What is in it                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------------- |
| Order    | The number; the date and time under it                                                                |
| Pairs    | Photos of the first two pairs, the name and the color of the first one, "and 2 more"                  |
| Customer | The full name; the email under it                                                                     |
| Delivery | "Courier" or "Pickup"                                                                                 |
| Payment  | "Paid online", "Not paid", "Refunding", "Refunded", "Refund failed" in red, "Cash", "Card on receipt" |
| Status   | A dot and "Processing", "Completed" or "Cancelled"                                                    |
| Total    | Dollars, at the right                                                                                 |

- An online order that needs no payment, its total being under 50 cents, says "Online". The filter
  does not offer this value: such orders are too rare.
- Time is that of the browser. The storefront shows dates in UTC, so near midnight a buyer may see
  another day for the same order. **[proposed]**
- The tabs are the statuses with their counts. They are links, since the choice lives in the
  address: the `Tabs` of `@swoosh/ui` keep it to themselves. A count follows the search and the
  filters, but not the chosen tab.
- Search: a part of the name, email or phone, or the whole number, as the API does today. It is sent
  300 ms after the last key.
- Filters: payment, one value of the column at a time, and delivery.
- Sorting: by number, which is also by date, and by total. The newest order is first by default. A
  press on the header changes the direction.
- 20 orders a page.
- Tab, search, filters, sorting and page live in the address. A change of any but the page returns
  to the first page. "Back" undoes a tab, a filter, a sorting and a page; typing in the search makes
  no steps of its own. A value the panel does not know is ignored. A page after the last one shows
  the last one.
- First load: rows of a skeleton. Next loads: the old rows stay, paler, until the new ones come.
- Nothing found: "No orders match" with a button that clears the search and the filters. No orders
  at all: "No orders yet".
- A failure takes the place of the rows, with a retry; the tabs and the filters stay.
- Rows open nothing before stage 5.

### The API

`adminOrders` keeps its access and gets:

| In      | New                                                                                      |
| ------- | ---------------------------------------------------------------------------------------- |
| input   | `paymentStatus`, `paymentMethod`, `deliveryMethod`; `sort` by number or total, both ways |
| answer  | how many orders each status has under the same search and filters                        |
| an item | the first photo of the product as it is now; `null` when it has none                     |

- Without `sort` the answer is as today. Orders with one total go by number, the newest first.
- The total is not stored; it is counted from the lines, as the bot already does for the sum of a
  day. Storing it is not worth a migration for a shop of this size. **[proposed]**
- Photos are not tied to colors, so a white pair may show the photo of a black one. The color stands
  next to it.

### The table

`Table` is a component of `@swoosh/ui`. **[author]** It takes a list of columns, each with a header,
what a cell shows and whether it sorts; the rows; the current sorting and what to call when it
changes; what to show instead of rows. It is a real `<table>`, and a sorted header has `aria-sort`.
It knows nothing about the address, requests or filters: those belong to the panel, where the next
sections take them from `shared`.

## Stage 3: guest view

- "View as guest" stands under the form of the sign-in and on "No access". It makes no session and
  no account. **[author]** The choice lives in the tab of the browser until the person signs in or
  presses "Leave".
- The screens are the same, with a bar on top: "You are looking around as a guest. Nothing can be
  changed, and buyers' details are hidden." In place of the name and the email a cell says "Hidden".
- Buttons that change something are shown but do not work, and say why. The first ones come with
  stage 5.
- A guest searches orders by number only.
- A person of the staff who is signed in never becomes a guest.
- In later stages guests do not see the journal, notifications, staff, buyers, subscribers, and can
  not save CSV with personal data. Their addresses say that the section is for the staff.

The API gets `guestOrders`, open to anyone:

- It takes the page, the filters and the sorting of `adminOrders`, and a number instead of a search.
- Its orders have no name, email, phone, address, comment or promo code: the type has no such
  fields, so they can not be sent by mistake. The name of the shop of a pickup is there.
- `adminOrders` stays closed, as it is now.
- The privacy page of the storefront says that only the staff sees orders. In this stage it gets one
  more line: visitors of the panel see what was ordered and for how much, never who ordered it. The
  panel is not published before that. **[proposed]**
- Later sections with personal data get such a request too. A section without personal data opens
  its own request for reading. No change is ever open to a guest.

## Approaches

**How a guest looks in.**

- _Requests of their own, no account._ Picked: the author chose a guest without an account; requests
  apart from those of the staff are **[proposed]**. The cost is a second request for orders, leads
  and reviews.
- _One request that hides fields from everyone but the staff._ When a session of a manager ends, the
  answer would turn into "Hidden" without a word instead of asking to sign in. One forgotten field
  would also show personal data to the world.
- _A shared account with the role of a guest._ The session is one for both sites: the guest would be
  signed in to the storefront, and a buyer would lose their own session.

**The table.**

- _An own `Table`._ Picked by the author.
- _TanStack Table._ It sorts and filters in the browser, while here the API does it. It is worth
  coming back to when columns have to be moved, hidden or pinned.
- _A ready grid, such as AG Grid._ Against the decision on own components.

**The order of work.**

- _Section by section, each finished._ Picked: after every stage there is something to use.
- _All of the API first, then the screens._ The needs of a screen are seen only when it is built.

## Tests

Jest and the integration tests of the API, by `ai/rules/testing.md`. One of them reads the whole
answer of `guestOrders` and finds no name, email, phone, address or comment of the buyer. A test in
the browser comes with stage 6, when an order can be walked from the storefront to its completion in
the panel. **[proposed]**

## Left to the builder

- Names of files, components, inputs and enums, by the rules in `ai/rules/`.
- How the filters and the address are divided between hooks and components.
- The look of what the mockup does not show: "No access", errors, the card of a row on a phone.

## Docs that change with it

- With stage 1: React Router gets a row in the stack of `AGENTS.md`, and its decision gets the
  version.
- With stage 3: a new decision about the guest view. It changes the decision on closed pages, which
  says that the panel is closed to guests.
- `ai/map.md` and `apps/admin/README.md`, with each stage that makes them wrong.
