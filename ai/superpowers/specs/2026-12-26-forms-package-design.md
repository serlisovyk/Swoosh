# Forms package `@swoosh/forms`

MY-958, MY-959. One package of forms for the storefront and the admin panel: an app gives a list of
fields and `onSubmit`, React Hook Form works inside. Every form of the storefront is on it.

## What a person sees

Every form of the storefront looks and behaves as before it moved.

- A press checks every field. A wrong one gets its text under it, the first of them gets the focus,
  nothing is sent.
- An error stays until the next submit.
- While the form is being sent the button shows it, and a second press or Enter sends nothing.
- A refusal of the API: errors of fields stand under them; otherwise its message stands above the
  button. What was typed stays, the captcha gives a new token. A refusal that names only fields the
  form does not show shows its message.
- A password is cleared after every answer of `onSubmit`, also a successful one.
- With a captcha that has not passed yet, nothing is sent and a message says so.
- Before the page comes alive the button is disabled, so neither a press nor Enter sends the form.
  What a person or a password manager typed by then stays in the fields.
- After an error that the browser finds, and while the captcha has not passed, a password stays.

## The API

```ts
import { Form, type FormItem } from '@swoosh/forms'
```

| Prop              | What it is                                             |
| ----------------- | ------------------------------------------------------ |
| `fields`          | The list of items, in page order                       |
| `onSubmit`        | `(values, captchaToken)`; gives a refusal or nothing   |
| `submitLabel`     | The text of the button                                 |
| `submitIcon`      | Its icon, optional                                     |
| `submitVariant`   | Its look, as of `Button`                               |
| `submitClassName` | Its place in the layout of the app                     |
| `defaultValues`   | What the fields hold at first; optional, read once     |
| `captchaSiteKey`  | Turns the captcha on; without it the token is `''`     |
| `className`       | For the `<form>`: the width and the layout of the page |
| `aria-label`      | The name of the form, when it needs one                |

A refusal is `{ message: string; fields?: FieldErrors }`, so the mutation hooks of the storefront
fit as they are. The package knows nothing of Next, Apollo or the environment.

### A field

Common: `type`, `name`, `label`, `required`, `check(value, values)` that returns an error code,
`messages` by code, `className` and `visibleWhen(values)`. `name` is a key of the values of the
form, a nested one as `address.city`, as the API names it; a checkbox takes only a boolean key. A
wrong name fails the type check.

| `type`     | Its own settings                             | Checked by itself                    |
| ---------- | -------------------------------------------- | ------------------------------------ |
| `text`     | `placeholder`, `autoComplete`, `variant`     |                                      |
| `email`    | `placeholder`, `autoComplete`, `variant`     | the shape and the length of an email |
| `password` | `placeholder`, `autoComplete`, `isAnyLength` | the least and the most length        |
| `phone`    | `placeholder`                                | digits only, the length              |
| `textarea` | `placeholder`, `rows`, `variant`             |                                      |
| `checkbox` | `label` may be markup                        |                                      |
| `radio`    | `options`, `isLabelHidden`                   |                                      |

`variant` is that of `Input` and `Textarea`: `box` or `line`. `isAnyLength` is for a password that
is not a new one, a current or a repeated one: its length is not checked.

`required` puts the mark at the label and checks for an empty value. The codes, limits and patterns
come from `@swoosh/shared`; the package holds the texts of the built-in checks, and `messages` of a
field replace any of them. A code without a text reads "Check this field."

A setting of another type, such as `options` of a text field, fails the type check.

### Items that are not fields

- `{ type: 'content', key, content }` stands where it is in the list: the link "Forgot password?".
  `content` may also be a function of the values: the sums that follow the delivery method.
- `{ type: 'group', key, className?, 'aria-label'?, fields }` is a block of items, also of groups;
  with a name it is a `section`, without one a `div`.
- `{ type: 'submit', key }` says where the captcha, the failure and the button stand. Without it
  they stand at the end.

The layout is the app's: it places the groups and the fields by their `className`.

### Hidden fields

A field with `visibleWhen(values)` is shown while it returns `true`. A hidden one is neither shown
nor checked, and keeps what was typed: the password under "Create an account". Its value is still
given to `onSubmit`, so the app leaves out what it does not mean.

### A field under an option

An option of a `radio` field is `{ value, label, field? }`. The field, such as the shops of a
pickup, stands under its option with an indent and is shown by CSS while the option is chosen. It
keeps what was chosen, and is checked and given to `onSubmit` whatever the option.

## A field type of an app

Named, built with the first one: `{ type: 'custom', name, render }`, where `render` gets the value,
the change handler and the error. The component lives in the app that uses it, so a heavy field of
the admin panel never reaches the storefront.

## Before the page comes alive

A page rendered on the server has a form before React runs. Without care a press would send it by
the browser, the password in the address.

- The submit button is disabled until the form is hydrated. A disabled default button also stops the
  submit by Enter.
- The `<form>` has `method="post"`: whatever sends it, no value goes into the address.
- The fields are uncontrolled (`register`), so hydration keeps what was typed. A radio chosen that
  early is the exception: it is unchosen again. A field with a default value takes that value.

## Not here

Rating, photos, colors, markdown, `select`, a Cancel button, drafts, a warning about unsaved
changes, clearing anything but a password after success: an app gives the form a new `key`.
