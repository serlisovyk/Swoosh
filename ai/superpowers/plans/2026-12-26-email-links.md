# Plan: pages of the links in letters (MY-903)

Spec: `ai/superpowers/specs/2026-12-26-email-links-design.md`.

All in `apps/web/src/features/auth`; routes in `app/`, links in `ROUTES`, return addresses in
`shared/session`.

1. Refactor: `AuthPage` keeps breadcrumbs and heading; the guest guard with the two columns becomes
   `guest-panel`, the skeleton moves up to `components/auth-skeleton`.
2. `/forgot-password`: `narrow-auth-page`, `panel-notice`, `forgot-password-form`, the link in the
   sign-in form.
3. `/reset-password`: `reset-password-form`; success calls `endSession`.
4. Both confirmations: one `link-confirmation` with texts and an action; two thin components give it
   their mutation hook.
5. Docs: map, README of the app, the three specs of the API, the sign-in spec.

Tests first, one spec per screen, on the real Apollo client with a stub of the network: rules, one
text for any email, bad and missing token, weak password, signed-in browser after a reset, guest and
signed-in confirmation, one request per press, none on opening, token out of the address,
`email: TAKEN`, return addresses.

Check: `pnpm verify`; the pages of a build answer 200 on port 3203, without a referrer header.
