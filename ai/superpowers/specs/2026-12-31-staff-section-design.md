# The section "Staff" (MY-1015)

Date: 2026-12-31 · Status: approved

Ends stage 19 of the [admin panel](2026-12-27-admin-panel-design.md). The invitations themselves are
in [MY-1014](2026-12-31-staff-invitations-design.md). **[author]** marks a decision of the author,
**[proposed]** a choice of this document.

## Intent

The API can invite a person and change a role, but only by a request. The owner sees who works in
the shop, adds a manager and takes access away in the panel.

## Not doing

Deletion of an account, roles of one's own and a table of rights, changing the name or the email of
another person, a search, staff in the search of Ctrl+K: a shop has a few people. When a person
joined is in the journal.

## The page

`/staff`, in the group "Team" of the menu, before "Journal". "Invite a person" stands above.

**Invitations** come first, only when there are any. They are read in one request, up to 100.

| Column | What is in it                                                         |
| ------ | --------------------------------------------------------------------- |
| Name   | The name and the email                                                |
| Role   | "Administrator" or "Manager"                                          |
| State  | A dot and "Waiting until January 3, 6:00 PM", or "The link has ended" |
|        | "Send again" and "Cancel"                                             |

**Staff** are below, the newest account first, 20 on a page.

| Column | What is in it                                                  |
| ------ | -------------------------------------------------------------- |
| Name   | The name and the email, or the email alone; "You" at one's own |
| Role   | "Administrator" or "Manager"                                   |
|        | "Change role"                                                  |

Two tables and not one: an invitation is not an account, has other buttons and comes from another
request, and one list of both could not be split into pages. **[proposed]**

Loading, a failure with a retry, a card for a row on a phone: as in the other lists. Each table has
its own failure.

## Inviting

A dialog: name, email, role. "Manager" is chosen at first.

| The answer       | What the form says                                                        |
| ---------------- | ------------------------------------------------------------------------- |
| Sent             | It closes: "Invitation sent to nina@example.com", the list shows it       |
| `email: INVITED` | "This email is invited already. Send the invitation again from the list." |
| `email: TAKEN`   | "This email has an account already.", with a button "Change its role"     |
| Another refusal  | At its field, or above the button                                         |

"Change its role" finds the account by its email and opens the dialog of the role with the role that
was chosen here. No letter is sent: the person signs in with the password they have.

- **"Send again"** works at once: "Invitation sent to nina@example.com". The old link stops working.
- **"Cancel"** asks: "Cancel the invitation of Nina? The link in the letter stops working."
- An invitation that was accepted or cancelled meanwhile: "This invitation is no longer waiting",
  and both lists are read again.

## Changing a role

A dialog with three choices: "Administrator", "Manager", "No access". It says what will happen
before it is confirmed.

| The change              | The text                                                        |
| ----------------------- | --------------------------------------------------------------- |
| To an administrator     | "Nina will see and change everything, this section included."   |
| To a manager            | "Nina will see orders, requests and reviews."                   |
| To no access            | "Nina loses access to the panel at once. The account stays as a |
|                         | buyer's, with its orders."                                      |
| One's own, to a manager | "You will lose access to this section at once."                 |
| One's own, to no access | "You will lose access to the panel at once."                    |

- Done: "Nina is a manager now" or "Nina has no access now", and the list is read again.
- **The last administrator:** the API refuses, the dialog stays open and says "The last
  administrator keeps the role. Make someone else an administrator first."
- **A buyer who did not confirm the email:** "This person has not confirmed the email yet, so the
  role can not be given."

Both refusals are `CONFLICT`. The panel tells them apart by the account: the first can only happen
to one of the staff, the second only to a buyer. The API keeps its answers.

## A person who has lost access

Today the panel asks who is signed in once, when it opens. A dismissed manager would see failures
instead of "No access".

- When the API answers `FORBIDDEN`, the panel asks again who this is. Another role: the panel opens
  anew with it. "No access" for a buyer, the menu of a manager for a former administrator. The same
  role: the failure stays where it was.
- The bell asks every minute, so the open panel of a dismissed person closes without an action.
- Changing one's own role does the same at once.
- Unsaved work is lost then: it could not be saved anyway. **[proposed]**

## Who sees it

| Who           | Menu     | The page                                   |
| ------------- | -------- | ------------------------------------------ |
| Administrator | the link | works                                      |
| Manager       | no link  | "This section is for administrators only." |
| Guest         | no link  | "This section is for the staff only."      |

A guest gets no list with hidden names, unlike orders: with names and emails hidden only roles are
left. **[author]**

## The API

`users(input)` takes `roles`, a list: only accounts with one of them; left out gives all, as today.
The section of customers (MY-1016) asks for buyers with it. **[proposed]**

- _A query `staff` of its own._ Not picked: the same page of the same type, once more.

Everything else is ready. No migration.

## Journal

Nothing new is written. Entries of the section `STAFF` lead to `/staff`.

## Tests

- API, integration: `roles` alone and with a search, one role and two, a manager who is refused.
- Panel: both lists, inviting, each refusal, the way from a taken email to the role, sending again,
  cancelling, each text of a role, the last administrator, one's own role, `FORBIDDEN` with another
  and with the same role, a guest and a manager.
- Browser: an administrator invites a manager and cancels it; takes access away from a manager whose
  panel is open, and that panel shows "No access" at the next action.
