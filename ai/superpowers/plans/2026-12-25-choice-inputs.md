# Choice Inputs Plan

**Goal:** `@swoosh/ui` has a checkbox, a radio group, a quantity input, a star rating and a star
rating input. Each form value is a native input. Linear: MY-881.

## Components

```ts
const CONTROL_SIZE = { medium: 'medium', small: 'small' } as const

interface CheckboxProps {
  // every prop of <input> but type and size
  label: ReactNode
  error?: string
  size?: ControlSize
}

interface RadioGroupProps {
  label: string
  isLabelHidden?: boolean
  name: string
  options: RadioOption[] // { value, label, content?: ReactNode }
  defaultValue?: string
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string
  onChange?: ChangeEventHandler<HTMLInputElement>
}

interface QuantityInputProps {
  label: string // the accessible name, not shown
  name?: string
  value?: number
  defaultValue?: number
  min?: number // 1
  max?: number
  size?: ControlSize
  error?: string
  disabled?: boolean
  className?: string
  onValueChange?: (value: number) => void
}

interface RatingProps {
  value: number // 4.3
  className?: string
}

interface RatingInputProps {
  label: string
  name: string
  defaultValue?: number
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string
}
```

```tsx
<Checkbox
  name="consent"
  required
  size="small"
  label={
    <>
      I accept the <a href="/privacy">privacy policy</a>
    </>
  }
/>

<RadioGroup
  label="Delivery"
  name="delivery"
  defaultValue="pickup"
  options={[
    {
      value: 'pickup',
      label: 'Pickup from a shop',
      content: (
        <RadioGroup label="Shop" isLabelHidden name="shop" options={shops} />
      ),
    },
    { value: 'courier', label: 'Courier' },
  ]}
/>

<QuantityInput label="Quantity" value={2} max={5} onValueChange={change} />
<Rating value={4.3} />
<RatingInput label="Your rating" name="rating" required />
```

## Native inputs and `'use client'`

| Component       | Under the look                 | `'use client'`          |
| --------------- | ------------------------------ | ----------------------- |
| `Checkbox`      | `input type="checkbox"`        | no: `useId` only        |
| `RadioGroup`    | `input type="radio"`           | no                      |
| `RatingInput`   | five `input type="radio"`      | no: CSS fills the stars |
| `Rating`        | no field                       | no                      |
| `QuantityInput` | `input type="text"`, `numeric` | yes: state and handlers |

A value reaches `FormData` without React code. A server component can render the first four; a
function such as `onChange` can be passed only from a client one.

## Shared parts of a field

`Field` puts the label above the control, which a box with its text and a group do not fit. Its
error and its required mark become `components/field-error/` and `components/required-mark/`, with
their styles; `Field` and the new components use them. The ids and ARIA stay `getErrorId` and
`getControlAria`. Neither is exported from the package.

## Behavior

**Checkbox.** The input comes before its `<label>`. A click on a link inside a label does not reach
the box: the browser does this, jsdom too. Under `forced-colors` the box stays native.

**RadioGroup.** A `<fieldset role="radiogroup">` named by its `<legend>`, with `aria-invalid`,
`aria-required` and the error. `content` of an option is shown under it by `:has(:checked)`, and
`display: none` keeps it away from the keyboard and screen readers. Its inputs stay in the form and
keep their choice: a person who comes back finds it. A form reads them only when their option is
chosen. Before the page is interactive and after a form reset this stays right, as no state copies
the DOM.

**QuantityInput.** `useQuantity` keeps the text while it is typed; the logic of limits is in
`utils/quantity/`.

- Typing: only digits stay. Nothing is reported.
- Blur or Enter: an empty field takes the previous number; a number below `min`, zero too, becomes
  `min`; one above `max` becomes `max`. Enter also writes the result into the input before the form
  is sent.
- `onValueChange` gets a number only when it differs from the current one: after blur, Enter or a
  button. Gathering quick presses into one request is the job of the cart.
- At a limit the button has `aria-disabled` and does nothing: it keeps the focus.
- `max` below the current number: the number stays and nothing is reported; plus is off, the first
  minus goes to `max`. The caller shows why in `error`.
- A button counts from the typed text, also when the field was not left.
- `max` below `min`: nothing is left, both buttons are off and nothing is reported.
- The field takes six digits.
- With `value` the field shows `value` and nothing else: a parent that keeps its number keeps it on
  the screen. A number shown ahead of the server is the job of the cart.
- Without `value` the component keeps the number from `defaultValue`, `min` by default. A form reset
  does not change it.

**Rating.** The stars are hidden from a screen reader, a hidden text says `Rated 4.3 out of 5`. The
value is rounded to one digit and kept within 0 and 5. Each star is filled by its own share, the
fifth of 4.3 by 30%: a width on an overlay. "No reviews yet" is the app's text, not a rating of 0.

**RatingInput.** A separate component: it shares only the star. A `<fieldset role="radiogroup">`
with radios named `1 star` to `5 stars`, hidden to the eye and focusable. Tab enters the group,
arrows choose, Space chooses the first. A screen reader says the group name, then
`4 stars, radio button, 4 of 5`. Stars up to the chosen or the hovered one are filled.

## Look

Read from the design (`UI`, checkout, cart, registration with errors, product reviews).

| Part           | Design                                                                  |
| -------------- | ----------------------------------------------------------------------- |
| Checkbox       | 22 px square, 1 px `#d6d6d6`; checked: black, white tick of 2 px        |
| Checkbox error | red border                                                              |
| Checkbox text  | 10 px from the box, `#474747`, 15 px; 13 px for the consent             |
| Radio          | 21 px circle, 1 px `#d6d6d6`; checked: black ring, black dot of 12 px   |
| Radio group    | caption 18 px line 28, 20 px above; options 15 px apart, text 15 px     |
| Nested choice  | 30 px to the right, 15 px apart                                         |
| Quantity       | 111 x 50, buttons 35; small 90 x 41, buttons 25                         |
| Quantity color | border `#eceff4`, number 14 px `#323638`, signs `#a7a7a7`               |
| Rating         | stars 14 px, 4 px apart, `#474b4e`, the rest outlined                   |
| Rating input   | stars 19 px, 3 px apart, empty `#d3d3d3`; label 15 px, 7 px before them |

The quantity has the same size at 360, 768 and 1920; `small` is the order summary.

The design has no focus, hover or disabled state, no error of a group or a quantity, no chosen star
in the form and no fractional rating. Here:

- Focus: the ring of `interaction.module.css`, around the box, the circle or the star.
- Disabled: `--opacity-disabled` and `not-allowed`.
- Error: red border on the radios and the quantity, message under the control.
- Chosen and hovered stars take the color of the shown rating.
- Colors: `--color-silver`, `--color-dark-grey` and `--color-graphite` stand for the nearest ones;
  one new token, `--color-frost` `#eceff4`, for the quantity border.
- Quantity signs are `--color-grey`: at a limit the button also takes `--opacity-disabled`.

## Files

In `packages/ui/src`:

- `components/`: `field-error/`, `required-mark/`, `checkbox/`, `radio-group/` with `radio-button/`,
  `quantity-input/` with `quantity-button/`, `rating/`, `rating-input/`.
- `hooks/use-quantity.ts`, `utils/quantity/`.
- `types/`: `control`, `checkbox`, `radio-group`, `quantity-input`, `rating`.
- `constants/`: `control`, `rating`.
- `styles/visually-hidden.module.css`, `styles/tokens.css`.
- `components/field/`: uses the two extracted parts.
- The indexes: named exports only.

Also `packages/ui/README.md`. `ai/map.md` lists no components and does not change. No new library,
no change in `apps/*` or `packages/shared`.

## Order

Each step: test first, then code and stories.

1. `FieldError` and `RequiredMark` out of `Field`; its tests stay green (`refactor`).
2. `Checkbox`.
3. `RadioGroup`.
4. `utils/quantity`, `useQuantity`, `QuantityInput`.
5. `Rating`, `RatingInput`.
6. README.

## Tests

- By role and name; `defaultValue`, `name` and the chosen value are read through `FormData`.
- Checkbox: the label ticks it, the link inside does not; error and description.
- Radio: arrows are the browser's and not tested; the nested group is inside its option; its value
  stays in the form after another choice.
- Quantity: empty, zero, letters, above `max`, Enter, `max` lowered, buttons at the limits, one
  report per change, form reset.
- Rating: the name for 4.3, the share of each star, values outside 0 to 5.
- Rating input: five names, `required`, `FormData`.
- `axe-core` for every component, with and without an error.

## Check

The checks of `AGENTS.md`. Storybook on port 6016: empty, chosen, error, disabled and focus of each
component, desktop and 390 px, mouse and keyboard; `:has()` states and names in the accessibility
tree; the contrast in the accessibility panel. A real screen reader is not tried.

## Decided by the author

Approved on 2026-12-25:

1. Nested choice: its value stays in the form and is read only with its option.
2. Quantity signs: darker than the design.
3. A lowered `max`: the number stays until the person acts.
4. A fractional rating: the exact share.
5. Chosen stars: the dark color of the shown rating.

## `required`

With a native `required` on radios, a nested group that is not shown blocks the form: tried in the
browser, "Courier" is chosen and the button does nothing, with no message to see.

- `RadioGroup` and `RatingInput`: a `<fieldset>` has no `required` of its own, so here it means
  `aria-required` and the mark. The radios get no native attribute; the form checks the choice.
- `Checkbox` is one native input and takes every prop of it, so `required` stays native, as in
  `Input`.
- A form whose option `content` holds a native `required` field sets `noValidate`.
