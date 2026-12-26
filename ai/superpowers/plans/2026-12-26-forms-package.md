# Forms package (MY-958)

Spec: [forms package](../specs/2026-12-26-forms-package-design.md).

## How it works

`Form` calls `useForm` of React Hook Form with `mode: 'onSubmit'`, `reValidateMode: 'onSubmit'` and
`shouldFocusError: false`. Every field, a radio too, is registered with `register`: one mechanism,
and `useController` would lose what was typed before hydration. The rule of a field gives a code,
the text is chosen when it is shown, so the codes of the API (`setError`) go the same way. Focus:
one effect after a submit takes the first `[aria-invalid="true"]` control, inside a radio group too.
After a refusal `resetField` clears the passwords. No `watch`: `formState` only, and `useWatch` when
`visibleWhen` arrives.

Tried in a throwaway with React Compiler: these calls work under it; React Hook Form does not stop a
second submit by itself, so the button's `isLoading` does.

## Files

`packages/forms`, used as source like `ui`; inside it the imports are relative:

- `package.json` (`react-hook-form`, `@marsidev/react-turnstile` from the catalog, `@swoosh/ui`,
  `@swoosh/shared`), `tsconfig.json`, `jest.config.ts`
- `src/components/`: `form` with `form-field` (a switch by type) and `captcha` in it, `form-failure`
- `src/hooks/`: `use-form-submit`, `use-hydrated`
- `src/utils/check-field`, `src/constants/`, `src/types/`, `src/index.ts`

Outside it:

- `packages/ui`: `RadioGroup` takes `ref` for its inputs (no `value` needed); Storybook also reads
  `../../forms/src/**/*.stories.tsx`.
- `turbo.json`: `build-storybook` and `dev` of `ui` read the stories of the package.
- `apps/web`: `LoginForm` renders `Form` with `features/auth/constants/login-form.constants.tsx`;
  `checkLoginForm` and its tests go. `shared/forms` stays, its captcha too.
- `oxlint.config.ts`: the React rules cover `packages/forms`. `.dockerignore`: the package.
  `pnpm-workspace.yaml`: the turnstile in the catalog.
- Docs: decision `2026-12-26-forms-package.md` in place of `2026-12-23-forms.md`, "Forms" of
  `ai/rules/react.md`, the stack of `AGENTS.md`, `ai/map.md`.

## Order of work

Each with its test first.

1. `RadioGroup` takes `ref`.
2. The package: its set-up and the checks of a field by type.
3. `Form` with its fields: values, errors, focus, refusal, double press, before hydration.
4. The captcha in `Form`.
5. Stories: every field type, a form with errors, a refusal.
6. Sign-in moves to the package.
7. Docs.

## Tests

- `check-field`: each type, empty and edge values, `required`, `check`, the other values.
- `Form`: what a person sees for each point of the spec; `renderToString` has a disabled button and
  `method="post"`; values typed before `hydrateRoot` are sent; `findViolations` of `@ui/tests`.
- Types: `// @ts-expect-error` is forbidden by the linter, so a wrong name and a setting of another
  type are tried by hand once with `typecheck` and named in the report.
- `sign-in-screen.spec.tsx` passes with its expectations unchanged.

## Check

- The checks of `AGENTS.md`.
- Storybook on 6016.
- Sign-in in a browser (web 3110, API 4110): errors and focus, a wrong password, too many attempts,
  the captcha with the test keys, a double press, filled by the browser; 360, 390, 768 and desktop.
- Before hydration. Sign-in is drawn only in the browser, so a probe page, not committed, renders a
  `Form` on the server in a built app: with the scripts blocked a press and Enter send nothing and
  the address does not change; with a slow load what was typed stays and is sent.
