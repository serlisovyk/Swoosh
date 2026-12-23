# Categories of products

MY-843. What a client of `/graphql` gets.

## Operations

| Operation                   | Who    | Answer                 |
| --------------------------- | ------ | ---------------------- |
| `categories`                | anyone | a list of `Category`   |
| `category(slug)`            | anyone | the `Category`         |
| `createCategory(input)`     | admin  | the new `Category`     |
| `updateCategory(id, input)` | admin  | the changed `Category` |
| `deleteCategory(id)`        | admin  | `true`                 |

A `Category` has `id`, `name`, `slug` and `position`.

## Fields

- `name`: trimmed, not empty, at most 100 characters.
- `slug`: Latin small letters, digits and single hyphens between them, at most 100 characters. The
  administrator gives it; it is not made from the name.
- `position`: a whole number from 0 to 1000.

`createCategory` needs all three. `updateCategory` changes only the fields that were sent; a field
sent as `null` is refused, and an empty input changes nothing.

## The list

Ordered by `position`, categories with the same one by `name`. It has no pages and gives at
most 100. An empty shop gives an empty list.

## Errors

- No category with this slug or id: `NOT_FOUND`.
- A name that exists, in any case of letters, or a slug that exists: `VALIDATION_FAILED` with
  `name: TAKEN` or `slug: TAKEN`. When both are taken, the answer names one of them.
- A field or a slug of a wrong format: `VALIDATION_FAILED` with the field.
- An id that is not a UUID: `BAD_REQUEST`.
