# @swoosh/forms

A form from a list of fields and `onSubmit`, for the storefront and the admin panel, on React Hook
Form and the components of `@swoosh/ui`.

```tsx
const LOGIN_FIELDS: FormItem<LoginInput>[] = [
  { type: FIELD_TYPE.EMAIL, name: 'email', label: 'Email', required: true },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'Password',
    required: true,
  },
]

<Form
  fields={LOGIN_FIELDS}
  submitLabel="Sign in"
  onSubmit={login}
/>
```

An item of the list is a field, markup (`CONTENT`), a block of items (`GROUP`) or the place of the
captcha, the failure and the button (`SUBMIT`); without it they stand at the end.

The `content` of a `CONTENT` item may be a function of the values of the form. An option of a radio
field may hold one `field`, shown under it while the option is chosen.

```tsx
{
  type: FIELD_TYPE.GROUP,
  key: 'address',
  className: styles.address,
  fields: ADDRESS_FIELDS,
}
{
  type: FIELD_TYPE.PASSWORD,
  name: 'password',
  label: 'Password',
  visibleWhen: ({ createAccount }) => Boolean(createAccount),
}
```

The layout belongs to the app: `className` of the form, of a group, of a field and of the button.

The package is used as source, so it has no build. Its stories are in the Storybook of
[`@swoosh/ui`](../ui/README.md).

```sh
pnpm --filter @swoosh/forms test
pnpm --filter @swoosh/forms typecheck
```
