# Individual orders: design

MY-846. A buyer asks for a pair that the catalog does not have, and a manager leads the request to
its end.

## Operations

| Operation                                | Who              | Answer                 |
| ---------------------------------------- | ---------------- | ---------------------- |
| `createIndividualOrder(input)`           | anyone           | `true`                 |
| `individualOrders(input)`                | manager or admin | `IndividualOrdersPage` |
| `changeIndividualOrderStatus(id, input)` | manager or admin | the `IndividualOrder`  |
| `deleteIndividualOrder(id)`              | manager or admin | `true`                 |

An `IndividualOrder` has `id`, `name`, `phone`, `email`, `message`, `status` and `createdAt`.

`createIndividualOrder` needs the captcha and takes 5 calls in 5 minutes from one address.

## Fields

`name`, `phone` and `email` are required, `message` may be left out or `null`: the buyer writes
there what else the manager should know. `name` and `message` are trimmed and hold at most 100 and
1000 characters, an empty string is `REQUIRED`. `phone` is 1 to 20 digits, as in the profile: a
plus, spaces, brackets and dashes are `INVALID`. `email` follows the rule of
[contact requests](2026-12-23-contact-requests-design.md).

## Statuses

`NEW`, `IN_PROGRESS`, `CONTACTED`, `COMPLETED`, `SPAM` and `ARCHIVED`. A request starts as `NEW`.
Any status may change to any other one.

## The letter

The request and its letter are saved together: both or neither. The letter goes to `MANAGER_EMAIL`,
in Russian, with the name, the phone, the address and the message, if there is one, as plain text.
Its reply address is the one of the buyer, and its subject holds nothing the person typed. How
letters leave: [emails](2026-12-23-emails-design.md).

## The list

Newest first, with pages; requests of the same moment keep one order. `status` leaves only the
requests in it, without it or with `null` all are listed. `total` counts what the filter leaves.

## Errors

- A missing, long or wrong field: `VALIDATION_FAILED` with the field.
- A status that is not in the list: the schema refuses the query, `BAD_REQUEST`.
- No request with this id: `NOT_FOUND`. An id that is not a UUID: `BAD_REQUEST`.
