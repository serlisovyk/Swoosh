# Contact requests: design

MY-847. A question from the contacts page reaches the shop and is not lost in the mail.

## Operations

| Operation                     | Who              | Answer                |
| ----------------------------- | ---------------- | --------------------- |
| `createContactRequest(input)` | anyone           | `true`                |
| `contactRequests(input)`      | manager or admin | `ContactRequestsPage` |
| `deleteContactRequest(id)`    | manager or admin | `true`                |

A `ContactRequest` has `id`, `name`, `email`, `message` and `createdAt`.

`createContactRequest` needs the captcha and takes 5 calls in 5 minutes from one address.

## Fields

All three are required. `name` and `message` are trimmed and hold at most 100 and 1000 characters,
`email` is an address of at most 254. It becomes the reply address of a letter, so it holds only
printable ASCII without the quote: a quoted part may hold commas and line breaks, and other
alphabets hold separators and look-alike letters. A Cyrillic address is refused, an international
domain passes in its `xn--` form.

## The letter

The request and its letter are saved together: both or neither. The letter goes to `MANAGER_EMAIL`,
in Russian, with the name, the address and the message as plain text, the line breaks of the message
kept. Its reply address is the one of the author, and its subject holds nothing the person typed.
How letters leave: [emails](2026-12-23-emails-design.md).

## The list

Newest first, with pages; requests of the same moment keep one order.

## Errors

- A missing, long or wrong field: `VALIDATION_FAILED` with the field.
- No request with this id: `NOT_FOUND`. An id that is not a UUID: `BAD_REQUEST`.
