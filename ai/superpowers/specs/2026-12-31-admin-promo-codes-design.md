# Promo codes in the panel (MY-1013)

Date: 2026-12-31 · Status: approved

Stage 18 of the [admin panel](2026-12-27-admin-panel-design.md). The rules of a code are in the
[design of promo codes](2026-12-23-promo-codes-design.md) and stay. **[author]** marks a decision of
the author, **[proposed]** a choice of this document.

## Intent

A code for a sale is made by a request to the API today. The owner makes it alone and sees how often
it was used.

## Not doing

Codes for one buyer, a discount for some products, deletion (orders keep their code, switching off
replaces it), a search, tabs by state, a generator of codes, promo codes in the search of Ctrl+K: a
shop has a few of them.

## The page

`/promo-codes`, in the group "Sales" of the menu, after "Orders". The newest is first, 20 on a page.

| Column   | What is in it                                     |
| -------- | ------------------------------------------------- |
| Code     | `SALE10`                                          |
| Discount | "10%" or "$15"                                    |
| Minimum  | "$100"; empty when any sum fits                   |
| Ends     | The date and the time; empty when it does not end |
| Used     | "3 of 100", or "3" without a limit                |
| State    | A dot and one word, see below                     |
|          | "Edit", and "Switch off" or "Switch on"           |

The state is the first that holds, in the order the API checks them: "Off", "Expired", "Used up",
"Active".

- Above it: "New promo code". Loading, a failure with a retry, "No promo codes yet": as in the other
  lists. On a phone a row is a card.
- "Switch off" and "Switch on" work at once, without a question: the other button takes it back. A
  message says "SALE10 is switched off", the focus stays on the button.

## The form

A dialog over the list, one for creating and changing, as for categories.

| Field          | Rules                                                         |
| -------------- | ------------------------------------------------------------- |
| Code           | Required, up to 30 characters, saved in capitals, unique      |
| Discount       | "Percent", 1 to 100, or "Amount, $": one of the two is chosen |
| Minimum sum, $ | Optional. "Counts only items at full price."                  |
| Ends           | Optional, a date and a time                                   |
| How many uses  | Optional, a whole number                                      |
| Switched on    | A checkbox, on in a new code                                  |

- **The end** is typed by the clock of the person. Under the field the form says when it comes:
  "Ends on January 15, 2027 at 6:00 PM, your time." A moment that has passed: "This moment has
  passed: the code will not work." It can still be saved.
- **Another code text** in a saved code: "Buyers can no longer use SALE10."
- **A limit that is already reached:** "Used 12 times already: the code will not work."
- "Placed orders keep their discount" stands in the form of a code that was used.
- An error of the API stands at its field: "This code already exists". Anything else stands above
  the button.
- Saved: the dialog closes, "Promo code created" or "Promo code saved", the list shows it. A code
  that is not there any more: the message, and the list is read again.

## Who sees it

| Who           | Menu     | The page                                             |
| ------------- | -------- | ---------------------------------------------------- |
| Administrator | the link | works                                                |
| Manager       | no link  | "This section is for administrators only."           |
| Guest         | the link | the list with "Hidden" for the code; buttons are off |

**What does a guest see?**

- _Everything but the code._ Picked. **[proposed]** A visitor of the portfolio sees the section, and
  no working code gets out. It is how orders and leads hide a buyer.
- _No section at all._ Less code, but the section is then not in the portfolio.

## The API

- `guestPromoCodes(input)`, for anyone: the same list without `code`. The type has no such field, so
  it can not be sent by mistake.
- `setPromoCodeActive(id, isActive)`, for administrators. `updatePromoCode` replaces the whole code:
  pressed in a list that was opened an hour ago, it would bring back the old limits. **[proposed]**
- `createPromoCode`, `updatePromoCode` and `promoCodes` keep their inputs and answers.

## Journal

A new section `PROMO_CODES`, for administrators only. The subject is the code. An entry leads to
`/promo-codes`.

| Action               | Changes                                                               |
| -------------------- | --------------------------------------------------------------------- |
| `PROMO_CODE_CREATED` | `PERCENT` or `AMOUNT`: nothing to the value                           |
| `PROMO_CODE_CHANGED` | `CODE`, `PERCENT`, `AMOUNT`, `MINIMUM_SUM`, `EXPIRES_AT`, `MAX_USES`, |
|                      | `IS_ACTIVE`: before, after                                            |

Switching is `PROMO_CODE_CHANGED` too. A change without a difference writes nothing, an order that
spends a code neither. Each entry is in the transaction of its change; this brings a migration.

## Shared code

- `@swoosh/forms`: a field of a date with a time, the native one of the browser. An end that nobody
  touched is sent back as it was, with its seconds.
- The panel: reading and writing a price in dollars moves from the products to its shared code.
- `@swoosh/ui`: an icon for the menu.

## Tests

- API, integration: each action with its entry, a change without a difference, switching that keeps
  the limits, a guest who gets no code, a manager who is refused.
- Panel: the four states, creating with a percent and with an amount, the hints, a taken code, a
  failure, switching, a guest and a manager.
- Browser: an administrator makes a code, it takes its discount off a cart on the site; switched
  off, it is refused there.
