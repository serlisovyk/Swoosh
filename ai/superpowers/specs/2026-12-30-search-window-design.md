# The search window of the panel (MY-1007)

Date: 2026-12-30 · Status: approved

Stage 15 of the [admin panel](2026-12-27-admin-panel-design.md), on the API of
[the search across sections](2026-12-30-global-search-design.md). **[author]** marks a decision of
the author, **[proposed]** a choice of this document.

## Intent

A member of the staff gets to an order, a request or a product from any section without taking the
hands off the keyboard. **[author]**

## Not doing

Commands such as "Create product", a history of searches, photos in the results.

## Opening and closing

- A button next to the bell: at the top of the side column on a desktop, in the top bar on a phone.
  It shows "Ctrl K", on a Mac "⌘K"; on a narrow screen the icon alone. Everyone has it, a guest too.
  **[proposed]**
- Ctrl+K, on a Mac Cmd+K, opens the window instead of the action of the browser, also while the
  focus is in a field. It works by the place of the key, so any layout of the keyboard opens it.
- While another window is open, such as a question before an action or the notifications, the
  shortcut does nothing. A jump from there would leave that window over another page. **[proposed]**
- Esc, the cross and a press outside close it. The focus goes back to where it was.
- Every opening starts empty.

On a phone the window takes the whole screen.

## The window

The heading "Search", a field with the focus in it, the results under it. The field stays in view
while the results scroll.

| Viewer        | Placeholder                                   |
| ------------- | --------------------------------------------- |
| Administrator | "Order number, name, email, phone or product" |
| Manager       | "Order number, name, email or phone"          |
| Guest         | "Order number or product name"                |

The field takes up to 100 characters. The question is sent after a pause in typing, and nothing is
sent for less than 2 characters without the spaces around them.

## States

| State         | What a person sees                                                   |
| ------------- | -------------------------------------------------------------------- |
| Nothing typed | "Type at least 2 characters." and what can be found                  |
| Searching     | grey lines in place of the results, "Searching…" for a screen reader |
| Nothing found | "Nothing found for “text”."                                          |
| Failed        | the message of the failure and "Try again"                           |
| Found         | the groups                                                           |

Results are shown only for the text that is in the field. An answer to an older text is never shown,
also when it arrives last. A screen reader hears "Searching…", the number of results and "Nothing
found".

## Results

Groups in this order, an empty one is left out. A manager has no products, a guest has orders and
products only.

| Group         | Title of a result | Line under it                 | Leads to                |
| ------------- | ----------------- | ----------------------------- | ----------------------- |
| Orders        | Order 10214       | buyer · status · total · date | the page of the order   |
| Custom orders | name              | status · email · date         | the page of the request |
| Messages      | name              | status · email · date         | the page of the message |
| Products      | name              | state · price · category      | the form of the product |

- A guest sees no buyer in the line of an order: the API does not give one.
- Statuses, prices and dates are written as in the lists.
- An order whose number is the typed text stands first in its group: a part of a phone may match the
  same digits. **[proposed]**
- A group with more than it shows ends with "All 37 orders", "All 12 custom orders", "All 8
  messages" or "All 9 products": the list of the section with this search in its address.

## Keyboard

- The first result is chosen at once. Down and Up move the choice, past the last one to the first.
  The chosen one is kept in view. The "All …" lines are chosen the same way.
- Enter opens the chosen one and closes the window.
- The mouse chooses by pointing and opens by a press. A press with Ctrl, Cmd or Shift opens it
  elsewhere, as with any link, and the window stays.
- The field is a combobox with a listbox and `aria-activedescendant`, so a screen reader names the
  chosen result while the focus stays in the field. **[author]**

## Leaving an unsaved page

A result opened from a form with unsaved changes asks the same question as a link. "Stay" keeps the
page with what was typed.

## Errors

A guest above 30 a minute and the staff above 60 see the message of the refusal with "Try again". An
ended session goes the way of any other request.

## Tests

- Panel: the shortcut and the button, each state, the groups of each viewer, the keys, the pause and
  the short text, a late answer to an old text, the "All …" links, a jump out of unsaved changes.
- Browser: an order is opened by its number with the keyboard only, the focus comes back after Esc,
  axe on the open window.
