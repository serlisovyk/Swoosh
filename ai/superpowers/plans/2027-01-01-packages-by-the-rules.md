# Plan: the shared packages by the rules (MY-1080)

There is no spec: nothing changes for a person, apart from three latent faults described here; the
rest follows `ai/rules/`. Only `packages/ui`, `packages/forms` and `packages/shared` change.

## Latent faults

- `Dialog` with `onCloseRequest` asks to close on an Escape that belonged to a list or a window
  inside it. It leaves a prevented key and a key of another `dialog` alone.
- A list row draws its fields past `visibleWhen`. Rows and single fields are drawn by one
  `FieldView`.
- `SelectField` does not pass its edit on to the fields that follow it.

`follows` inside a list stays as it is: the marks of edited fields are names with an index, which a
removed row shifts, so making it work takes more than passing the values.

## Order of work

1. `docs:` this plan.
2. `fix:` each of the three faults, with its test seen failing.
3. `refactor:` the order of constants and types.
4. `refactor:` helpers of hooks move to `utils/`.
5. `refactor:` what a `map` computes moves into item components.
6. `refactor:` `useOpen`; handlers as functions; names; limits; `@media`; blank lines; imports.
7. `refactor:` one `joinClassNames`, `clamp`, `keepDigits`, hidden text, megabyte, shop name, key of
   a form item; `test:` one `RouterLink`.
8. `docs:` the missing stories and the README of `shared`.

Options that nobody uses, the spinner under reduced motion and new tokens are left to the author.

## Check

The tests cover what moves. Types and tests of the three packages and both front ends, formatting,
linter, the build of Storybook, and the changed components looked at there.
