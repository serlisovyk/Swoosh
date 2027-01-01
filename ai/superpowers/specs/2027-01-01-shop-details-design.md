# The section "Shop details" (MY-1021)

Date: 2027-01-01 · Status: approved

Ends stage 21 of the [admin panel](2026-12-27-admin-panel-design.md). The data and its rules are in
[MY-1019](2026-12-31-shop-data-design.md), the site reads it in MY-1020. **[author]** marks a
decision of the author, **[proposed]** a choice of this document.

## Intent

The owner changes the phone, the hours and the price of delivery alone, without a programmer and a
release.

## Not doing

The name, the logo and the icon of the shop **[author]**. Deleting a shop, an order of the shops by
hand, hours by days of the week. Shops in the search of Ctrl+K: there are a few of them.

## The page

`/shop-details`, in a new group "Settings", the last in the menu. One request reads everything, so
there is one loading and one failure with a retry. Under the title: "Changes show on the site within
a few minutes. Orders already placed stay as they are."

Three blocks, one under another.

**Contacts:** "Phone" and "Email", both required, with "Save contacts".

**Delivery:** "Courier price, $" and "Free from, $", both required, with "Save prices". A line under
the fields follows what is typed and says what a buyer will get:

| The values                   | The line                                                                 |
| ---------------------------- | ------------------------------------------------------------------------ |
| 10 and 150                   | "The courier costs $10 and is free when the items come to $150 or more." |
| 0 in either of them          | "The courier is free for every order."                                   |
| One of them is not a sum yet | nothing                                                                  |

**Pickup shops:** a table with "New shop" above it.

| Column        | What is in it                       |
| ------------- | ----------------------------------- |
| Name          | `Swoosh Central`                    |
| Address       | `12 Central Street`                 |
| Opening hours | `Daily from 10 AM to 10 PM`         |
| State         | A dot and "Open" or "Closed"        |
|               | "Edit", and "Close" or "Open again" |

The oldest is first, as on the site. On a phone a row is a card, as in the other lists.

- _Two forms, each with its button._ Picked. **[proposed]** The API saves contacts and prices by two
  requests, so each answer stands at its own form.
- _One button for the page._ Looks simpler, but one half could be saved and the other refused.

## Saving contacts and prices

- Saved: "Contacts saved" or "Delivery prices saved", and the form has the saved values. Nothing was
  changed: "No changes to save", without a request, as in the other forms.
- A wrong format is said before sending, by the rules of the API. An error of the API stands at its
  field, any other above the button.
- Leaving with something unsaved in either form asks once, as in the form of a product.
- **Two administrators at once:** the later save stays. **[proposed]** The journal has both, with
  the values before and after. A version, as a product has, would need a migration for two rows that
  change a few times a year.

## A shop

A dialog for a new one and for changing: "Name", "Address", "Opening hours", all required. Under the
hours: "One line, for example: Daily from 10 AM to 10 PM."

- A taken name: "A shop with this name already exists." at the field.
- Saved: the dialog closes, "Shop created" or "Shop saved", the list shows it.

**Closing** asks first: "Close Swoosh Garden? Buyers can no longer choose it. Orders already placed
keep its name and address, but not its hours. Tell the buyers who have not picked up yet."

- _The question is the same for every shop._ Picked. **[proposed]**
- _It says how many orders wait in this shop._ More useful, but the API can not count them today; it
  would be a change of its own.

**Opening again** works at once: closing takes it back. "Swoosh Garden is open again."

**The last open shop:** "Close" is off, and the reason is "The last open shop can not be closed." If
another administrator closed the other one meanwhile, the API refuses with `CONFLICT`: the dialog
says the same, and the list is read again.

A shop that is not there any more can not happen: shops are not deleted.

## Who sees it

| Who           | Menu     | The page                                                             |
| ------------- | -------- | -------------------------------------------------------------------- |
| Administrator | the link | works                                                                |
| Manager       | no link  | "This section is for administrators only."                           |
| Guest         | the link | everything, with the fields and buttons off: "A guest can not change |
|               |          | the shop." All of it is on the site anyway **[author]**              |

## The journal

Entries of the section `SHOP` lead to `/shop-details`. Until now they led nowhere.

## What changes outside the panel

The limits of the phone, the address and the hours move from the API to `@swoosh/shared`, so the
form and the API have one copy. The requests, the schema and the database stay as they are.

It is merged after MY-1020: before it a new phone would show in the panel and not on the site.

## Tests

- Panel: the three blocks; each field with a wrong value; each line under the prices; saving, no
  changes, an error at a field and above the button; leaving with unsaved contacts and with unsaved
  prices; a new shop, a taken name, closing, opening again, the last open shop and its `CONFLICT`; a
  guest and a manager; the way from the journal.
- Browser: an administrator changes the price of the courier and closes a shop, the API gives the
  new values, and both are put back. How soon the site shows them is checked in MY-1020: waiting a
  minute in every run is not worth it. At 1280 and 375 pixels, with axe.
