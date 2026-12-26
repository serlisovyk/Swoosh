# The delivery address in the account (MY-905)

[Spec](../specs/2026-12-26-address-design.md)

## Choices

- **Fields:** `AddressFields` takes values and messages, nothing else; the checkout will use it, so
  the feature exports it.
- **Requests:** `myAddress` and `updateAddress`, one hook each. The answer of the mutation is
  written into the query, because an address has no id.
- **Deletion:** the same mutation with `null` in every field.
- **Focus:** the heading of the screen stays in place and takes the focus.
- **Reuse:** the skeleton of the account and its message with "Try again" move up from the layout.

## Order

Each step with its test first.

1. The move of the two shared components.
2. The `pencil` icon.
3. `AddressFields`.
4. The route, the menu line and the screen.
5. Docs.

## Check

`pnpm verify`; the built page answers on port 3205; the operations are called on the running API.
