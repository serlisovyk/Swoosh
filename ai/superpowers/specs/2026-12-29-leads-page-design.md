# The page "Leads" of the admin panel (MY-993)

Date: 2026-12-29 · Status: approved

What the [design of the requests](2026-12-29-requests-design.md) leaves open for the page. The API
is the one of MY-992.

## Addresses

| Address                    | What opens                               |
| -------------------------- | ---------------------------------------- |
| `/leads`                   | leads to `/leads/custom-orders`          |
| `/leads/custom-orders`     | the list of custom orders                |
| `/leads/messages`          | the list of messages of the contact form |
| `/leads/custom-orders/:id` | one custom order                         |
| `/leads/messages/:id`      | one message                              |

"Leads" stands in the menu in a group "Requests", between "Sales" and "Team", with the icon of a
letter. Status, search and page live in the address of a list, as in the orders. A change of kind
starts from a clean list.

## The lists

- Heading "Leads". Two rows of links: the kind ("Custom orders", "Messages") and the status ("All"
  and the six), each status with its count. "All" counts without spam, as it lists without spam.
- A search: "Name, email or phone" for custom orders, "Name or email" for messages.
- Columns: Received, Name, Contacts, Message, Status. The name is the link to the request; the whole
  row is its target. The message is cut after two lines; an empty one reads "No message".
- Nothing at all: "No custom orders yet", "No messages yet". Nothing under the search or the status:
  "No custom orders match", "No messages match", with "Clear search" while a text is searched.
- Loading, failure with a retry and a page after the last one are as in the orders.

## A request

Heading "Custom order" or "Message": a name there would reach the title of the tab and the history
of the browser. "Back to custom orders" or "Back to messages" leads to the list as it was left.
Under the heading: "Received <date and time>", "Status" as a select and "Delete". Then "Message",
"History", "Contacts" (name, email and phone as links) and the note with the line "The sender does
not see it".

- A status is saved as soon as it is chosen, with the toast "The status is saved". While it is on
  its way the select shows the new one and takes no other. A refusal puts the old one back.
- "Delete" asks "Delete this custom order?" or "Delete this message?": "The name, the contacts, the
  message and the note are removed. This can not be undone." with "Go back" and "Delete". The dialog
  stays while the answer is awaited. After it: a toast and the list, in place of the request in the
  history of the browser.
- Loading is a skeleton; a failure has a retry. An id without a request reads "Custom order not
  found" or "Message not found" with a way to the list.

## Deleted by someone else

| What the person presses | What happens                                                       |
| ----------------------- | ------------------------------------------------------------------ |
| another status          | a toast that it was deleted; the page is read anew: not found      |
| "Save" of the note      | a toast that it was deleted and the note not saved; the text stays |
| "Delete"                | a toast that it was already deleted; the list                      |

A page nobody presses anything on stays as it was read.

## The guest

The lists have no search. Name, contacts and message read "Hidden", the date is not a link. The
address of a request says "A request is for the staff only." with the way back, and asks the API
nothing.

## The journal

An entry about a request names it "Custom order of <date and time>" or "Message of <date and time>",
in the time of the browser, as the time of the entry. It links to the request; an entry of a removal
does not.

## The privacy page

"Custom order requests" and "Messages from the contact form" name the status and a note of the
staff. The line about visitors of the admin panel adds that they see when a request was sent and how
far it is, never who sent it.
