# Input Fields Plan

**Goal:** `@swoosh/ui` has a text field, a text area, a password field and a phone field, each with
a label, a required mark and an error under it. Linear: MY-876.

## Components

```ts
type FieldVariant = 'box' | 'line'
```

- `Input`: the props of `<input>`, plus `label` (required), `error`, `variant` (`box` by default)
  and `action`, a control inside the field at its right.
- `Textarea`: the props of `<textarea>`, plus `label`, `error` and `variant`.
- `PasswordInput`: the props of `Input` without `type` and `action`.
- `PhoneInput`: the props of `Input` without `type` and `maxLength`; `type="tel"`, and
  `autoComplete="tel"` unless the caller says otherwise.
- `Field`: the label, the mark and the error around a control. The four above use it, and so will
  the later controls of `ui`. It is not exported from the package: nothing outside needs it yet.

`className` goes to the root of the field, which a form lays out. `name`, `ref`, `defaultValue` and
every other prop go to the real `<input>` or `<textarea>`, so `useActionState` with `FormData` and
`register` of React Hook Form both work.

## Behavior

- The label is a `<label>` of the control; `id` comes from the caller or from `useId`.
- `required` stays the native attribute, which a screen reader announces. The red asterisk is hidden
  from it. A form that shows its own errors sets `noValidate`, or the browser speaks first.
- With `error` the control has `aria-invalid`, and `aria-describedby` points to the message under
  it, after any id the caller passed. The message has `role="alert"`, as in Atrium. Moving the focus
  to the first wrong field is the job of the form.
- `line`: the label lies in the field and rises on focus, or when the field has a value or is filled
  by the browser. CSS alone: `:has()` with `:focus`, `:autofill` and `:not(:placeholder-shown)`. The
  control gets `placeholder=" "` when the caller gives none; a given one is seen only on focus. So
  `defaultValue` and server rendering need no state. It is made for text, email, tel, password and
  the text area, not for date types.
- `Field`, `Input` and `Textarea` have no `'use client'`: their only hook is `useId`, which server
  components have. `PasswordInput` and `PhoneInput` are client components.
- `PasswordInput`: an `IconButton` named `Show password` with `aria-pressed` switches the type. The
  icon is `eye` while the password is hidden and `eye-off` while it is shown. The shown text is not
  spell-checked or capitalized. A disabled field has a disabled button.

## Phone

The field rewrites the value of its one `<input>` as it changes, then calls the caller's `onChange`.
It removes spaces, `+`, `(`, `)` and `-`; anything else stays for the form to reject. The caret
stays after the same digit. A string `defaultValue` is cleaned too.

- What the person sees is what is sent: `+1 (202) 555-0123` turns into `12025550123` on paste.
- One input, so `name`, `ref`, `FormData`, `form.reset`, `register` and autofill, which fires an
  `input` event, need nothing special.
- `maxLength` is not offered: the browser would cut a pasted number before it is cleaned.
- Not cleaned: a value set through `ref`, as `reset` and `defaultValues` of React Hook Form do, a
  `value` of the caller, and text typed before the page became interactive. The form still checks
  the number.

Tried outside the repository with React 19.3, React Hook Form 7.92 and jsdom: paste, typing in the
middle, two separators in a row, `FormData`, `register` and both resets behaved as above.

Rejected: a formatted text with a hidden input for the digits (`ref`, `register`, autofill and
`defaultValue` would reach the wrong one of the two); cleaning on blur (Enter sends the raw text);
cleaning in the `formdata` event (React Hook Form does not read `FormData`).

## Look

Read from the design (`UI`, registration with errors, contacts, checkout, cart):

| Part        | Design                                                                     |
| ----------- | -------------------------------------------------------------------------- |
| Label       | 15 px, line 27, black, 5 px above the box; asterisk red                    |
| Box input   | 60 px high, 1 px border `#d6d6d6`, padding 10 and 20, square               |
| Box text    | 16 px, line 27, `#1c1c1c`; placeholder `#c1c1c1`                           |
| Text area   | the same box, 101 px high, padding 15 and 20                               |
| Line input  | 57 px high, 1 px black line below, padding 15 and 10, text 16 px `#2b2b2b` |
| Error state | red border `#f81d2a`, red value; messages 15 px red                        |
| Eye         | 20 px at 20 px from the right edge                                         |

The design has no focus, disabled or raised label. Here:

- Focus: the ring of the buttons (`interaction.module.css`), also over the red border.
- Disabled: `--opacity-disabled` and `not-allowed`, as the buttons.
- Raised label: 13 px, line 16, at the top of the 57 px; the value is under it. A text area of the
  line variant starts 57 px high; its text scrolls below the label, not under it. Both text areas
  resize vertically.
- The eye is always black: the grey one of the design looks disabled.
- Text is `--color-light-black`, the line label at rest `--color-graphite`: the nearest tokens.
- Colors of text pass WCAG AA, see "Decided by the author". The border stays as drawn: WCAG asks for
  no border of a text field, and the label names it.

## Files

In `packages/ui/src`:

- `components/field/`, `components/textarea/`, `components/input/` with `input/password-input/` and
  `input/phone-input/`: component, styles, tests, stories, `index.tsx`.
- `types/field.types.ts`, `types/input.types.ts`, `types/textarea.types.ts`.
- `constants/phone.constants.ts`: the separators.
- `utils/field/`: the id of the error and the ARIA attributes of a control.
- `utils/phone/`: cleaning a string and an input with its caret.
- `styles/control.module.css`: the box and line looks of `Input` and `Textarea`, taken with
  `composes`. `styles/tokens.css`: the new colors.
- The indexes of `components`, `types` and `utils`: named exports.

Also `packages/ui/README.md`. `ai/map.md` lists no components and does not change. Nothing in
`apps/*` or `packages/shared`, no new library.

## Order

Tests first in every step, then stories.

1. `utils/field` and `Field`: label, mark, error, the ARIA link, the raised label.
2. `Input`, both variants, with the shared control styles.
3. `Textarea`.
4. `PasswordInput`.
5. `utils/phone` and `PhoneInput`.
6. README.

## Tests

- By role and name: the label names the field, the asterisk does not; a required field is required.
- An error: `aria-invalid`, the description is the message, the caller's description stays; without
  one neither attribute.
- `name`, `defaultValue` and `ref` reach the control; `className` reaches the root.
- Line: a placeholder is always set.
- Password: the button switches the type, keeps its name, changes `aria-pressed`, submits nothing.
- Phone: paste, `FormData`, `defaultValue`, the caret after a removed character, `onChange` gets the
  digits.
- axe for every component.

## Check

The checks of `AGENTS.md`. Storybook on port 6176, desktop and 390 px: both variants and every state
by mouse and keyboard; the label with `defaultValue`, typing and a forced `:autofill`; the
accessibility panel for contrast; names and descriptions in the accessibility tree. Autofill of a
real profile and a real screen reader are not tried.

## Decided by the author

1. The phone field shows the digits only and stays one real input.
2. Text in red, an error message, the asterisk and the value of a wrong field, is `#d30f1b` (5.4 to
   1). Borders and lines keep the red of the design.
3. The placeholder is `#767676` (4.5 to 1).
4. Focus is the ring of the buttons, which a text field also shows after a click.
