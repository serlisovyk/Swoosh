# Invitations of the staff (MY-1014)

Date: 2026-12-31 · Status: approved

The first task of stage 19 of the [admin panel](2026-12-27-admin-panel-design.md). The section with
the list and the form is MY-1015. **[author]** marks a decision of the author, **[proposed]** a
choice of this document.

## Intent

A new manager has to register as a buyer first, then an administrator changes the role by a request.
The owner adds a person in one step, and the person sets the password by a link from a letter.
**[author]**

## Not doing

Roles of one's own and a table of rights, the section "Staff" (MY-1015), removal of an account of
the staff.

## How it goes

1. An administrator gives a name, an email and a role: manager or administrator.
2. The person gets a letter with a link to the panel, sets a password and signs in.
3. Until then there is no account: nobody can sign in, and "forgot password" sends nothing.

## The invitation is not an account

It lies in a table of its own: the name, the email, the role, the hash of the token, the end. The
account appears when the link is used. **[proposed]**

- _An account without a password from the start._ Not picked. It could be opened with "forgot
  password" after the invitation has ended, and an invited administrator would count as one: the
  last real one could then leave.

## Operations

| Operation                                         | Who           | What it does                            |
| ------------------------------------------------- | ------------- | --------------------------------------- |
| `inviteStaffMember(input: {name, email, role})`   | administrator | creates an invitation, sends the letter |
| `resendStaffInvitation(id)`                       | administrator | a new link and new 3 days               |
| `cancelStaffInvitation(id)`                       | administrator | removes it; its link is dead            |
| `staffInvitations(input)`                         | administrator | those who have not come yet, by pages   |
| `acceptStaffInvitation(input: {token, password})` | anyone        | makes the account; 5 in 5 minutes       |

An invitation has `id`, `name`, `email`, `role`, `createdAt` and `expiresAt`. One that has ended
stays in the list until it is sent again or cancelled.

**Refusals of `inviteStaffMember`,** as `VALIDATION_FAILED` at the field:

| Field and code   | When                                                  |
| ---------------- | ----------------------------------------------------- |
| `email: TAKEN`   | the email has an account, a buyer or one of the staff |
| `email: INVITED` | it has an invitation already; a new code              |
| `role: INVALID`  | the role is `USER`                                    |

For `TAKEN` the section offers to change the role of that account (MY-1015).

## The link

- It lives 3 days and works once. **[proposed]** The queue of letters keeps a sent letter up to 7
  days, so a longer life would leave a working link there. An administrator can send a new one.
- The database keeps only the hash of the token. A used, ended, replaced, cancelled and unknown link
  give the same answer: `token: INVALID`.
- Of two requests with one link at the same moment, one passes. The same holds for a cancellation.

## The page

`/accept-invitation` in the panel: a new password, twice. **[proposed]**

- Done: "Your password is set" and a link to sign in. A dead link: "The link no longer works. Ask
  the administrator for a new one."
- _The page of a new password on the site,_ not picked: it leads a manager to the shop, and offers a
  dead link a letter that never comes.

## The person has an account by then

They may register as a buyer while the invitation waits. The link proves that the email is theirs,
so it works: the account gets the role and the new password, the email is confirmed, its other
sessions end, its orders and its name stay. A role of the staff that it already has stays.

## Changing a role

`changeUserRole` stays, with two additions:

- It writes to the journal.
- A buyer whose email is not confirmed gets no role of the staff: `CONFLICT`. **[proposed]** Anyone
  can register with an email of another person and wait for the role.

## The letter

"You are invited to work at Swoosh Store as a manager." A button "Set a password". "The link is
valid for 3 days and works once. If you did not expect it, do nothing." It does not name who sent
it.

## Journal

A new section `STAFF`, for administrators only. The subject is the name of the person, the email
when there is none.

| Action                       | Changes                                         |
| ---------------------------- | ----------------------------------------------- |
| `STAFF_INVITED`              | `EMAIL` and `ROLE`: nothing to the value        |
| `STAFF_INVITATION_RESENT`    | none                                            |
| `STAFF_INVITATION_CANCELLED` | none                                            |
| `STAFF_JOINED`               | `ROLE`: before, after; the author is the person |
| `STAFF_ROLE_CHANGED`         | `ROLE`: before, after                           |

Neither a password nor a link is written there or to the logs. Each entry is in the transaction of
its change. The panel gets the words for them; an entry leads nowhere until MY-1015.

## Tests

- API, integration: the way from the invitation to a sign-in; each refusal; a link that is used,
  ended, replaced and cancelled; two at once; an account made in between; "forgot password" of an
  invited person; a last administrator with an invited one beside; an unconfirmed buyer; each entry;
  a manager, a buyer and a guest are refused.
- Panel: the page with a good and a dead link, two different passwords.
- By hand: the look of the letter, the way through it in a browser.
