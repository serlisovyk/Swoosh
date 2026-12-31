# Invitations of the staff: plan

MY-1014, after the [design](../specs/2026-12-31-staff-invitations-design.md).

## Where it goes

A module of its own, `identity/staff`: the invitations and `changeUserRole`, which moves there from
`users`. Both write to the journal, and the journal already takes the roles from `users`: a write
from `users` itself would make the two depend on each other. `users` keeps the queries of accounts,
`auth` gets one method that ends the sessions and the one-time tokens of an account.

## Order of work

Each step starts with its test and is one commit.

1. API: `changeUserRole` in `identity/staff`; a buyer with an unconfirmed email gets no role of the
   staff; the journal section `STAFF` with `STAFF_ROLE_CHANGED`, its migration and, in the panel,
   its words.
2. `@swoosh/shared`: the field code `INVITED`.
3. API: the table `staff_invitations`, the letter, `inviteStaffMember`, `resendStaffInvitation`,
   `cancelStaffInvitation`, `staffInvitations`, their two journal actions.
4. API: `acceptStaffInvitation` and `STAFF_JOINED`.
5. `@swoosh/forms`: the check of a repeated password moves there from the storefront, since the
   panel needs it too.
6. Panel: the page `/accept-invitation`, open without a session.
7. Docs that became wrong.

## Order of locks

Accepting: find the invitation, then the account or the email of the new one, then delete the
invitation. The same order as a password reset, so two requests with one link pass once, and nothing
waits in a circle with `changeUserRole`, which locks the administrators and then the account.

## Tests

- API: `tests/integration/identity/staff/`, the role cases in `users-role.integration.spec.ts`, the
  letter in `tests/unit/common/email`.
- Panel: `features/auth/components/accept-invitation-form/*.spec.tsx`, the route and the words of
  the journal.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px: the
whole way from an invitation to a sign-in, and the letter.
