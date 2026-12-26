# Forms package `@swoosh/forms`

MY-958. One package of forms for the storefront and the admin panel: an app gives a list of fields
and `onSubmit`, React Hook Form works inside. Sign-in is the first form on it; the other forms of
the storefront move in MY-959.

## What a person sees

Sign-in looks and behaves as before.

- A press checks every field. A wrong one gets its text under it, the first of them gets the focus,
  nothing is sent.
- An error stays until the next submit.
- While the form is being sent the button shows it, and a second press or Enter sends nothing.
- A refusal of the API: errors of fields stand under them; otherwise its message stands above the
  button. What was typed stays, a password is cleared, the captcha gives a new token. A refusal that
  names only fields the form does not have shows its message.
- With a captcha that has not passed yet, nothing is sent and a message says so.
- Before the page comes alive the button is disabled, so neither a press nor Enter sends the form.
  What a person or a password manager typed by then stays in the fields.
- After an error that the browser finds, and while the captcha has not passed, a password stays:
  only a refusal of the API clears it.

## The API

```ts
import { Form, type FormItem } from '@swoosh/forms'
```

| Prop             | What it is                                                   |
| ---------------- | ------------------------------------------------------------ |
| `fields`         | The list of fields and of markup between them, in page order |
| `onSubmit`       | `(values, captchaToken)`; gives a refusal or nothing         |
| `submitLabel`    | The text of the button                                       |
| `submitIcon`     | Its icon, optional                                           |
| `defaultValues`  | What the fields hold at first; optional, read once           |
| `captchaSiteKey` | Turns the captcha on; without it the token is `''`           |
| `className`      | For the `<form>`: the width of the page                      |
| `aria-label`     | The name of the form, when it needs one                      |

A refusal is `{ message: string; fields?: FieldErrors }`, so the mutation hooks of the storefront
fit as they are. The package knows nothing of Next, Apollo or the environment.

### A field

Common: `type`, `name`, `label`, `required`, `check(value, values)` that returns an error code, and
`messages` by code. `name` is a key of the values of the form, a nested one as `address.city`, as
the API names it; a checkbox takes only a boolean key. A wrong name fails the type check.

| `type`     | Its own settings              | Checked by itself                    |
| ---------- | ----------------------------- | ------------------------------------ |
| `text`     | `placeholder`, `autoComplete` |                                      |
| `email`    | `placeholder`, `autoComplete` | the shape and the length of an email |
| `password` | `placeholder`, `autoComplete` | the least and the most length        |
| `phone`    | `placeholder`                 | digits only, the length              |
| `textarea` | `placeholder`, `rows`         |                                      |
| `checkbox` | `label` may be markup         |                                      |
| `radio`    | `options` of `RadioGroup`     |                                      |

`required` puts the mark at the label and checks for an empty value. The codes, limits and patterns
come from `@swoosh/shared`; the package holds the texts of the built-in checks, and `messages` of a
field replace any of them. A code without a text reads "Check this field."

A setting of another type, such as `options` of a text field, fails the type check.

### Markup between fields

`{ type: 'content', key, content }` stands where it is in the list: the link "Forgot password?".

## Layout and groups, built later

Designed now so that the list does not change its shape.

- `{ type: 'group', key, label?, columns?, className?, visibleWhen?, fields }` and `isWide` of a
  field: the address in two columns. MY-959.
- `visibleWhen(values)` of a field or a group: a hidden one is neither shown nor checked, and keeps
  what was typed. MY-959 for "Create an account", MY-910 for the courier.
- `content` as a function of the values, for a sum that follows the delivery method. MY-910.
- `variant: 'line'` of a field and `submitVariant`: the promo code and the contacts. MY-959.

The checkout on paper: a group of contacts, a checkbox "Create an account" with its password under
`visibleWhen`, a textarea, `content` with the lines and sums of the order, a radio of the delivery,
one of the shop (its address and hours are the `content` of an option), a group of the address, a
radio of the payment, the consent. `className` of the form and of the groups places them in the grid
of the page. The promo code is a form of its own, outside.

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

The other forms of the storefront (MY-959), rating, photos, colors, markdown, `select`, a Cancel
button, drafts, a warning about unsaved changes, clearing a form after success.
