# The section of subscribers in the panel (MY-1018)

Date: 2027-01-01 · Status: approved

Ends stage 20 of the [admin panel](2026-12-27-admin-panel-design.md). The file of subscribers exists
since [MY-1016](2027-01-01-customer-and-subscribers-design.md), the list and the removal since the
newsletter itself. **[author]** marks a decision of the author, **[proposed]** a choice of this
document.

## Intent

People leave an address at the bottom of the site, and nobody sees it. The owner takes the whole
list as a file, and removes an address when its person asks for it: the privacy policy promises
that.

## Not doing

Letters to subscribers **[author]**. Adding an address by hand. Removing many at once. A filter by
date, sorting. Subscribers in the search of `Ctrl+K`: an address is looked for once in a while.
**[proposed]**

## Who gets in

As in "Customers" **[author]**: an administrator works here; a manager sees "This section is for
administrators only."; a guest sees "This section is for the staff only.". Neither has the link in
the menu, and nothing is asked from the API for them.

"Subscribers" stands in the group "Sales", after "Customers". It needs one more icon in
`@swoosh/ui`, since the envelope is taken by "Leads".

## The list, `/subscribers`

| Column     | What is in it                                       |
| ---------- | --------------------------------------------------- |
| Email      | The address as text: there is no page to open       |
| Subscribed | The date and the time, as in the other lists        |
|            | "Delete", with the address in its name for a reader |

- The newest first, 20 on a page. The search and the page live in the address, as in "Customers".
- The search finds a part of the address, in any case. A new search starts from the first page.
- Loading, "No subscribers yet", "Nothing found" with "Clear search", a failure with "Try again".

## Deleting

A question first: "Delete nina@example.com? The address leaves the list. A CSV file downloaded
earlier still has it. The person can subscribe again on the site."

- Deleted: "Subscriber deleted", and the focus goes to the next row, as in "Categories".
- Someone else was faster: "The subscriber was already deleted", and the list is read again.
- The last row of the last page: the previous page opens.

## The file

"Download CSV" stands beside the search, as in "Orders". The file always has every subscriber. While
a search is on, a line by the button says so: "The file has all subscribers, not only the found
ones."

- _The search narrows the file too, as in "Orders"._ The request would get one more field, but the
  file is made for a mailing, and a half of the list taken by mistake looks like the whole.
  **[proposed]**

With no subscribers at all the button is off with its usual reason. A search that found nothing does
not turn it off.

## What changes in the API

- `newsletterSubscriptions(input)` gets `search`, by the rules of the other searches: `%` and `_`
  are plain characters.
- `deleteNewsletterSubscription` writes an entry of the journal in the same transaction. A new
  action, `NEWSLETTER_SUBSCRIPTION_DELETED`, needs a migration.

**The entry has no address.** The person asked to be forgotten, and the journal is never cleared. It
says who deleted it and when that address was left: "Subscriber of Jan 1, 2027, 2:06 PM". It leads
nowhere, as a deleted message.

**Its section is `SHOP`**, which only administrators read. **[proposed]**

- _`REQUESTS`, beside the deleted messages._ Closer in meaning, but a manager reads it, and this
  part of the panel is closed to them.
- _A section of its own._ One more filter for entries that appear a few times a year.

## Tests

- API, integration: the search by a part of an address, in capitals, with `%`, together with a page;
  an entry without the address in any of its fields; no entry when there was nothing to delete; a
  new subscription with a deleted address; a manager, a buyer and a guest are refused.
- Panel: the columns; the search and the page in the address; each state; the question, a deletion,
  one that came second, a failure; the last row of the last page; the button with no subscribers,
  with a search and with a search that found nothing.
- The menu and the address for each role, without a request.
- Browser: an address is left on the site, found in the panel and deleted; the file does not have it
  any more. At 1280 and 375 pixels, with axe.
