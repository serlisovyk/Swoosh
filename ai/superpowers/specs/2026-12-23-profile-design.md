# Profile, address and users

MY-842. What a client of `/graphql` gets, on top of
[accounts and access](2026-12-23-auth-design.md).

## Operations

| Operation               | Who    | Answer      | Limit of its own |
| ----------------------- | ------ | ----------- | ---------------- |
| `updateProfile(input)`  | signed | the `User`  |                  |
| `myAddress`             | signed | `Address`   |                  |
| `updateAddress(input)`  | signed | `Address`   |                  |
| `changePassword(input)` | signed | `true`      | 5 in 5 minutes   |
| `users(input)`          | ADMIN  | `UsersPage` |                  |
| `changeUserRole(input)` | ADMIN  | the `User`  |                  |

## Profile and address

- The profile is `name` and `phone`, read with `me`. A phone is 1 to 20 digits and nothing else. The
  address is `company`, `region`, `city`, `street`, `house` and `postalCode`. Every field of both
  may be empty (`null`).
- In a change, a field that is not sent stays and `null` clears it. An empty string is `REQUIRED`.
- Without a saved address `myAddress` answers `null`.
- A customer reaches only their own data: no operation takes the id of a user.

## Password

`changePassword` takes `currentPassword` and `password`, the new one. A wrong current password is
`VALIDATION_FAILED` with `currentPassword: INVALID`. The other sessions of the user end, the present
one stays. Of two changes at the same moment one passes and the other gets `INVALID`.

## Users

- `users` takes `page` (1 to 10 000, 1 by default), `pageSize` (1 to 100, 20 by default) and
  `search`, a part of the email in any case. It answers `items` and `total`, the number of users
  found. The newest come first. A page past the end has no items.
- `changeUserRole` takes `userId` and `role`. An unknown user is `NOT_FOUND`. Taking the role from
  the last administrator is `CONFLICT`, and so is a role of the staff for a customer whose email is
  not confirmed, see the [invitations of the staff](2026-12-31-staff-invitations-design.md).

## Text

- The NUL character in any text of any input is `INVALID` for that field.
- A name with `://`, or with a dot right before two Latin letters or two small letters of another
  alphabet, as in a link, is `INVALID`, at registration too: the name goes into letters.
