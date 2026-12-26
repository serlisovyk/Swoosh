# @swoosh/forms

A form from a list of fields and `onSubmit`, for the storefront and the admin panel, on React Hook
Form and the components of `@swoosh/ui`.

```tsx
<Form
  fields={[
    { type: 'email', name: 'email', label: 'Email', required: true },
    { type: 'password', name: 'password', label: 'Password', required: true },
  ]}
  submitLabel="Sign in"
  onSubmit={login}
/>
```

The package is used as source, so it has no build. Its stories are in the Storybook of
[`@swoosh/ui`](../ui/README.md).

```sh
pnpm --filter @swoosh/forms test
pnpm --filter @swoosh/forms typecheck
```
