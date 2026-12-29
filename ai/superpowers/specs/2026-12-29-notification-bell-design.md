# Notification bell of the panel (MY-997)

Date: 2026-12-29 · Status: waits for the author

The second half of stage 11 of the [admin panel](2026-12-27-admin-panel-design.md). What an event
is, who has read it and how long it lives is in the
[design of the API](2026-12-29-staff-notifications-design.md). **[author]** marks a decision of the
author, **[proposed]** a choice of this document.

## Intent

A person of the staff works in one section and notices a new order without opening the list.

## Where the bell is

- A manager and an administrator have it; a guest does not, and sends none of its requests.
- On a desktop it stands at the top of the side menu, beside the logo; below 1024px at the right of
  the top bar. There is one bell in the page at any width. **[proposed]**
- It shows how many events this person has not read: nothing at none, "99+" after 99. **[author]**
- A screen reader reads the number in the name of the button: "Notifications", "Notifications, 3
  unread", "Notifications, 99+ unread". A new number is not announced by itself. **[proposed]**

## The number

- Asked for when the panel opens, then once a minute while the tab is visible. A hidden tab sends
  nothing. On the return to the tab it is asked for at once. **[author]**
- Also asked for when the list is opened and after an event is marked.
- A failed request says nothing and leaves the last number. **[author]**

## The list

A press on the bell opens a dialog "Notifications", as the other dialogs of the panel; on a phone it
is nearly as wide as the screen. It closes with its button, Escape or a press outside, and the focus
returns to the bell. **[proposed]** The other way, a small panel next to the bell, needs a new
component for two places of the bell.

- The last 20 events, the newest first. Older ones are not shown and have no page. **[proposed]**
- Each says what happened and when; an unread one has an orange dot and bold text, and a screen
  reader says "Unread" before it.

| Event                   | Text                          | Opens                   |
| ----------------------- | ----------------------------- | ----------------------- |
| `ORDER_PLACED`          | New order 10214               | the page of the order   |
| `INDIVIDUAL_ORDER_SENT` | New custom order request      | the page of the request |
| `CONTACT_REQUEST_SENT`  | New message                   | the page of the message |
| `REVIEW_PENDING`        | Review of Harbor Low to check | the list of reviews     |
| `REFUND_FAILED`         | Refund failed for order 10214 | the page of the order   |

- A press on an event closes the list, opens what it names and marks it as read. The page does not
  wait for the mark, and a failed mark changes nothing else. When that page is open already, its
  data is asked for anew.
- "Mark all as read" stands above a list that is not empty. It marks everything up to the newest
  event shown, older than the 20 too; what came after stays unread. A failure is told by a toast. It
  stays when all is read and then changes nothing, so the focus is not lost after a press.
  **[proposed]**
- The list is asked for each time it opens. An open list does not change by itself. **[proposed]**

## States of the list

| State   | What is shown                            |
| ------- | ---------------------------------------- |
| Loading | a spinner, until there is a first answer |
| Empty   | "Nothing new"                            |
| Error   | the message of the API and a retry       |

A session that ended while the panel waits gives one toast and the sign-in, as any other request.

## Not done

Sound and notifications of the browser **[author]**, a number in the title of the tab, a page of all
events, a filter, a mark back to unread, a change of the API.
