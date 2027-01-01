# @swoosh/admin

The admin panel of Swoosh Store: React and Vite, with React Compiler, React Router and Apollo
Client. A manager or an administrator signs in; a buyer is told that they have no access. The menu
lists the sections, on a narrow screen behind a button.

The panel opens on "Home". "Needs attention" counts the orders to send, the refunds that failed, the
reviews to check, the new requests and, for an administrator, the products sold out or running low;
each line opens its list with the filter already chosen. "How the shop is doing" shows revenue,
orders and requests of the last 7, 30 or 90 days, each compared with the days before, as a chart
with a bar for a day and as a table. Days are in UTC.

The orders are a table with tabs by status, a search, filters, sorting and pages, all kept in the
address. A row opens the page of the order: the pairs and the sums, the buyer, the delivery, the
payment and a note of the staff. The way back leads to the same list.

The page of an order marks it as sent, or ready for pickup, completes and cancels it, and for an
administrator returns the money of an order paid online. Each action asks first and can not be
undone. Under the sums stands the history of the order: its latest entries of the journal. "Print"
opens the print window of the browser, which also saves a PDF. The sheet is for the buyer, so the
note of the staff, the history and who changed the status stay off it.

"Customers" is for administrators: the buyers of the shop, the newest first, found by a part of the
name or email, without the staff. The page of one shows their contacts, how many orders they made
and what they spent, and those orders; the page of an order leads there with "All orders of this
customer".

"Subscribers" is for administrators: the addresses left in the newsletter form, the newest first,
found by a part of the address. "Delete" asks first and removes one. "Download CSV" saves every
address, also during a search.

"Leads" holds what visitors send through the forms: custom orders and messages of the contact form,
each a list with tabs by status, a search and pages. A request opens on its own page with the whole
text, the contacts, the status, the note of the staff and its history; it can be deleted for good.

"Reviews" has tabs for the pending, published and rejected ones, a card with the product, the stars,
the text, the photos and the author, and "Publish" and "Reject". A review that changed while it was
read is shown anew and asked to be checked again.

"Products" is for administrators too: a table with the photo, category, gender, price, stock of all
sizes together and state, with tabs by state, a search, filters, sorting and pages. A press on a row
opens the stock of each color and size under it. There pairs are added or taken off, never set to a
total, and "Save stock" sends every changed size at once, so a purchase made meanwhile is not lost.

"New product" and "Edit" open a product on a page of its own: name, address, description, price,
colors with their sizes and details, with the stock below. A new product is a draft, which buyers do
not see until it is published; a published one can be taken off sale and put back. Only the changed
fields are saved, and a product that was changed meanwhile is not overwritten without a question.
Leaving with unsaved changes asks first, and a session that ends keeps the page until a sign-in in
another tab.

A product that exists takes up to ten photos, chosen or dropped on their block and sent at once.
Each needs a description, the first is the main one of the shop, and the order is changed by
buttons. They are saved with the rest of the form, and a saved photo is processed for a moment
before the site shows it.

"Duplicate" on the page of a product opens a new one filled with what is saved, without the address,
the photos and the stock. "Print" opens the print window of the browser: a card of the saved product
with its main photo, price, colors with sizes, description and details, without the number of pairs.

"Categories" is for administrators: the list in the order of the site, moved up and down with two
buttons, and a dialog that creates or changes one. The address follows the name of a new category
until it is written by hand. A category with products is not deleted. The storefront shows a change
within a few minutes.

"Blog" is for administrators: every article with its cover, topic, state and date, the newest
created first, with a filter by topic. "Publish", "Withdraw" and "Delete" each ask first. The panel
publishes at once; an article that the API scheduled is marked so.

"New article" and a title of the list open the editor: title, address, topic, summary, one cover
with a description, and the text in Markdown beside its preview, on a narrow screen behind "Write"
and "Preview". Buttons put in a heading, bold text, a link, a list and a photo; a photo is sent at
once and lives in the text as `![description](id)`, up to twenty in an article. "Save draft" and
"Publish" are each one request. An article changed meanwhile is not overwritten without a question,
and leaving with unsaved changes asks first.

"Promo codes" is for administrators: every code with its discount, minimum sum, end, uses and state,
the newest first. A dialog creates or changes one, and "Switch off" and "Switch on" work at once.
The end is read and written by the clock of the person, and one that nobody touched is kept to the
second. A code is never deleted, since orders may name it.

The journal is another section: who changed orders, products, requests, reviews, categories,
articles, promo codes, the staff, the details of the shop and the titles of the pages, and who
deleted a subscriber, and what, with filters by person and by section, all kept in the address. A
manager reads orders, requests and reviews, an administrator everything.

"Staff" is for administrators: everyone who works in the shop, the newest account first, and above
them the invitations that nobody has accepted yet. "Invite a person" sends a letter; for an email
that has an account it offers to give that account the role instead. An invitation is sent again or
cancelled, and "Change role" makes an administrator or a manager, or takes the access away. A person
whose role changes while the panel is open gets the panel of the new role at the next request that
the API refuses.

The letter of an invitation of the staff leads to `/accept-invitation`, open without a session: the
person sets a password there and then signs in.

"Shop details" is for administrators: the phone and the email of the shop, the price of the courier
with the sum that makes it free, and the pickup shops, which are added, changed, closed and opened
again. The last open shop can not be closed. A guest sees it all and changes nothing.

"Page titles" is for administrators: the title and the description of eight pages of the site, with
the length of each and a preview of a search result. An empty field means the text of the site, and
"Use the default" empties both. A guest sees it all and changes nothing.

A bell beside the logo, on a narrow screen in the bar at the top, counts the events that the
signed-in person has not read and lists the last twenty: new orders, requests and reviews, and
failed refunds. An event opens what it names and becomes read. The number is asked for once a
minute, only while the tab is visible. A guest has no bell.

A visitor looks around without an account: "View as guest" on the sign-in or on "No access". The tab
keeps the choice until "Leave", and a bar on top says so. A guest reads the same orders with
"Hidden" in place of the buyer, searches by number only and changes nothing: the buttons of an order
and of a review are off. A request shows a guest only its date and status, and opens nothing. Of a
review that is not published a guest sees only the product, the stars and the dates. A guest sees
the products, the categories, the blog with the drafts and the text of an article, and the promo
codes without their texts, which a manager does not. The journal, the history, the customers, the
subscribers and the list of the staff are for the staff.

"Download CSV" over the orders and the products saves what the search, the filters, the tab and the
sorting of the list find, all pages of it, as a file named by the list and the day. It is off for an
empty list, and for a guest on the orders, since that file holds personal data.

The session is the one of the storefront, so logging out here logs out there too.

## Environment Variables

Create `.env` here, or set the variables in the shell. `.env.example` has the same list.

```env
VITE_API_URL=http://localhost:4100
VITE_WEB_URL=http://localhost:3100
VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA
```

The key above is the public test key of Cloudflare Turnstile; the API needs the test secret key that
matches it. All three are written into the build. The API lets the panel read its answers from the
address that it has as `ADMIN_URL`.

## Hosting

The panel is at <https://admin.swoosh.serlisovyk.dev>, on Vercel, which builds it anew after a push
of `main`. `vercel.json` answers every address of the panel with `index.html`, sends the security
headers, keeps search engines out and turns off the builds of other branches. The rest is in the
settings of the project there:

- Root Directory `apps/admin`, Node.js 24.x. With another version the install stops.
- The three variables above: `VITE_API_URL` is `https://api.swoosh.serlisovyk.dev` and
  `VITE_WEB_URL` is `https://swoosh.serlisovyk.dev`. The build passes without them, but the page
  stays blank. The Turnstile key is the one of the storefront.
- `ENABLE_EXPERIMENTAL_COREPACK=1`, for the same reason as at [the storefront](../web/README.md).

A changed variable or setting works from the next deployment on.

## Commands

Run them here. The app loads the compiled `@swoosh/shared` and the types of the requests; from the
root, `pnpm dev --filter=@swoosh/admin --filter=@swoosh/shared`, `pnpm build` and `pnpm test` make
both first.

- `pnpm dev` serves the app at <http://localhost:5200> and reloads it on change. Run from the root,
  it also writes the types again when a request changes.
- `pnpm codegen` writes the types of the requests from the schema of the API.
- `pnpm build` compiles to `dist`.
- `pnpm preview` serves the build at the same address.
- `pnpm typecheck` and `pnpm test` check the app.

A taken port is an error for `dev` and `preview`.

## Browser Tests

The tests of the panel in a browser lie with those of the storefront, in `apps/web/e2e`: the home
page is read and its lines are followed, an order placed on the storefront is sent and completed
here, a request sent there is handled and is told of by the bell, a category is made, moved and
deleted, pairs are added to a product, a product is created, printed, sold, taken off sale and
copied, a promo code is made, used on the site and switched off, the price of the courier is changed
and a pickup shop is closed, a person is invited to the staff and a manager loses the access, a
buyer is found and their order is opened, and both files of CSV are downloaded. They build the panel
and serve it on port 5210. How to run them: [the storefront](../web/README.md).
