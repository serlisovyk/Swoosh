# The data of the shop in the database (MY-1019)

Date: 2026-12-31 · Status: approved

The first task of stage 21 of the [admin panel](2026-12-27-admin-panel-design.md): the API. The site
reads the data in MY-1020, the panel changes it in MY-1021. It replaces "the administrator does not
change them" of the [design of delivery](2026-12-23-delivery-design.md). **[author]** marks a
decision of the author, **[proposed]** a choice of this document.

## Intent

The phone, the email, the shops and the price of a courier are constants. A new phone needs a
release. The owner should change them without a programmer.

## Not doing

The name, the logo and the icon of the shop **[author]**. Hours by days of the week, holidays, an
order of the shops by hand, several prices of a courier. The pages of the site and of the panel.

## What is kept

A new module `modules/platform/shop` with two tables. `delivery` keeps the methods and counts the
price, and asks this module for the numbers.

**`shop_settings`**, one row that the migration writes.

| Column              | Rules                                                   | At the start        |
| ------------------- | ------------------------------------------------------- | ------------------- |
| `phone`             | Up to 30 characters: digits, spaces, `+`, `-`, `(`, `)` | `555-0147`          |
| `email`             | An email                                                | `hello@example.com` |
| `courier_price`     | Whole cents, from 0                                     | 1000                |
| `free_courier_from` | Whole cents, from 0; 0 makes the courier always free    | 15000               |

**`pickup_shops`**, the two shops of today.

| Column          | Rules                                                           |
| --------------- | --------------------------------------------------------------- |
| `id`            | A UUID instead of `central` and `garden`, as every other record |
| `name`          | Up to 100 characters, unique                                    |
| `address`       | Up to 200 characters                                            |
| `opening_hours` | Up to 100 characters, one line: "Daily from 10 AM to 10 PM"     |
| `closed_at`     | Empty while the shop is open                                    |
| `created_at`    | For the order of the list                                       |

_One table of names and values_ was not picked: numbers and texts would lie in one column without
rules.

## Reading

| Operation          | Who    | What it gives                                         |
| ------------------ | ------ | ----------------------------------------------------- |
| `delivery`         | anyone | As today; only open shops, the oldest first           |
| `shopContacts`     | anyone | `phone` and `email`                                   |
| `adminPickupShops` | anyone | Every shop with `isOpen`, for the panel and its guest |

- _`delivery` stays and contacts get a query of their own._ Picked. **[proposed]** The site reads
  them in different places: the footer on every page, delivery on three.
- _One query `shop` with everything._ One name to remember, but the site has to move to it, and
  every page would read the shops.

## Changing

For administrators.

| Operation                                                      | What it does                      |
| -------------------------------------------------------------- | --------------------------------- |
| `updateShopContacts(input: {phone, email})`                    | replaces both                     |
| `updateDeliveryPrices(input: {courierPrice, freeCourierFrom})` | replaces both                     |
| `createPickupShop(input: {name, address, openingHours})`       | an open shop                      |
| `updatePickupShop(id, input)`                                  | replaces the three                |
| `setPickupShopOpen(id, isOpen)`                                | closes the shop or opens it again |

- A shop is closed, not deleted, and can be opened again: a mistake is taken back. **[proposed]**
- A taken name is `name: TAKEN`.

**The last open shop**

- _Can not be closed: `CONFLICT`._ Picked. **[proposed]** The checkout and the page of delivery
  always offer a pickup. Two administrators who close the last two at the same moment: one is
  refused.
- _Can be closed, and the pickup disappears._ Right for a shop that only delivers, but the site
  needs a checkout without a pickup.

## Orders

| What happens                         | What an order does                                         |
| ------------------------------------ | ---------------------------------------------------------- |
| The price changes                    | Placed orders keep their sums: they are saved in the order |
| The price changes during a checkout  | Refused with `expectedTotal: CHANGED`; the site reads the  |
|                                      | new price and says that the sum changed. Works today       |
| The shop closes during a checkout    | Refused with `shopId: INVALID`, as an unknown shop today   |
| The shop is renamed, moves or closes | Placed orders keep the name and the address of that time   |

- **The hours.** An order finds them by the name of its shop today, so a new name would lose them.
  It gets a column `shop_id`; the migration fills it by the name. The hours are those of now, and
  empty when the shop is closed.
- **A repeated request.** The shop is checked before a repeat is looked for. A buyer whose answer
  was lost, and whose shop closed since, would get a refusal for an order that exists. The check
  moves behind it.
- Orders that wait in a shop do not stop it from closing. MY-1021 decides whether the panel warns.

## Letters

No letter has the phone or the email of the shop, contrary to what the task expected, so none
changes. The letter about a status takes its hours from the order, as above.

## Journal

A new section `SHOP`, for administrators only. The panel gets the words; the entries lead nowhere
until MY-1021.

| Action                    | Changes, before and after                     |
| ------------------------- | --------------------------------------------- |
| `SHOP_CONTACTS_CHANGED`   | `PHONE`, `EMAIL`                              |
| `DELIVERY_PRICES_CHANGED` | `COURIER_PRICE`, `FREE_COURIER_FROM`          |
| `PICKUP_SHOP_CREATED`     | none                                          |
| `PICKUP_SHOP_CHANGED`     | `NAME`, `ADDRESS`, `OPENING_HOURS`, `IS_OPEN` |

The subject is the name of the shop, or "Contacts" and "Delivery prices". A change without a
difference writes nothing. Each entry is in the transaction of its change.

## Until the site reads it

`SHOP_PHONE`, `SHOP_EMAIL` and `PICKUP_SHOPS` stay in `@swoosh/shared`: the footer and three pages
use them. Until MY-1020 a changed phone is not seen there, so MY-1021 is not released before it. The
constants of the price leave the API.

A checkout page that was open during the release sends the old id of a shop and is refused once. The
orders of the demo data take the first open shop instead of `central`.

## Tests

- API, integration: the values of the start; each change with its entry and without a difference; a
  new price in a new order and the old sum in an old one; a price that changed during a checkout; a
  closed shop in a new order, in an old one and in a repeated request; a renamed shop; the last open
  shop, also two at once; a manager, a buyer and a guest change nothing.
- The migration: an order of before gets its shop.
- Browser: the checkout and the page of delivery work as before.
