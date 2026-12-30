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

A `SELECT` field takes `options`, a `COLOR` field opens the picker of the browser. A `LIST` item
repeats a group of fields under names such as `colors.0.hex`, the names the API uses in its errors:

```tsx
{
  type: FIELD_TYPE.LIST,
  name: 'colors',
  addLabel: 'Add color',
  createItem: () => ({ name: '', hex: '#000000' }),
  createFields: ({ index }) => [
    { type: FIELD_TYPE.TEXT, name: `colors.${index}.name`, label: 'Color' },
  ],
  getRemoveLabel: ({ item }) => `Remove ${item.name}`,
}
```

`submitActions` adds buttons that submit under a name, which `onSubmit` gets as its third argument;
`Enter` in a field never presses them. `onSubmit` gives a refusal, nothing, or `savedValues`, which
become the unchanged values of the form. `onDirtyChange` tells whether something differs from them,
`disabled` switches the form off and `isBusy` makes its buttons wait.

The layout belongs to the app: `className` of the form, of a group, of a field and of the button.

The package is used as source, so it has no build. Its stories are in the Storybook of
[`@swoosh/ui`](../ui/README.md).

```sh
pnpm --filter @swoosh/forms test
pnpm --filter @swoosh/forms typecheck
```
