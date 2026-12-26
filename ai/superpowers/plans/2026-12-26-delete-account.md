# Plan: deletion of the account in the storefront (MY-927)

Spec: [the account](../specs/2026-12-26-account-design.md).

## Order

1. `refactor:` `QuestionDialog` moves from `features/reviews` to `shared/components`, its props to
   `shared/types`.
2. `features/account`: `delete-account.graphql`, `useDeleteAccountMutation`, `useAccountDeletion`,
   `DeleteAccountScreen` with `DeleteAccountForm`; `ROUTES.ACCOUNT_DELETE` and the route under
   `app/account`.
3. The item of the menu; the last tile takes the whole row on a narrow screen.
4. `apps/web/README.md`.

The form awaits the answer of the window inside `onSubmit`, so a wrong password lands under its
field. The session ends when the page is left, not before: a guest on an account page is sent to the
sign-in, and that would take the place of the home page.

## Check

Specs with a stubbed API, the page inside `Activity` as Next keeps it; the operation on a running
API; `pnpm verify`. The pages in a browser are checked by the lead.
