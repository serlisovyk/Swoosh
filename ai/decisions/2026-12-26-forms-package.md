# Forms: one package, `@swoosh/forms`, on React Hook Form

Date: 2026-12-26 · Status: accepted; sign-in is on it, the other forms follow (MY-959)

## Context

The storefront and the admin panel both have forms, checkout and the product among the large ones.
The API already answers with a code for each wrong field.

## Decision

- `@swoosh/forms` builds a form of both apps: a list of fields and `onSubmit`. React Hook Form works
  inside.
- The field components stay in `@swoosh/ui`; the package holds only what knows about a form as a
  whole. `Checkbox` and `Select` are used in the catalog without a form, and `Input`, `Textarea` and
  `Select` share `Field`.
- No schema library. A rule is the type of a field or its `check`, with the limits, patterns and
  error codes of `@swoosh/shared`.

Rejected:

- `useActionState` of React in the storefront: two ways to write a form, and checks, errors and the
  refusal of the API by hand in the larger ones.
- zod or yup: a second description of the rules that the input classes of the API hold
  (`2026-12-22-class-validator-over-zod.md`).

## Consequences

- A form checks simple rules before the request. With a captcha this is a must: a token works once.
- The codes from the API are shown under the same fields. Both sides name a nested field alike:
  `colors.0.hex`.
- An error stays until the next submit. A refusal of the API clears a password.
- A field is not controlled, so what was typed before hydration stays; until then the submit is
  disabled.
- `watch` of React Hook Form gives old values under React Compiler: `useWatch` is used instead.
- `onSubmit` sends an empty optional field as `null`, not as an empty string.
