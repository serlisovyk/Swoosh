# Plan: letters leave only through Resend (MY-868)

The shop has its own key and a confirmed domain, so the second way, a letter written to
`apps/api/.emails`, is deleted. No new code comes instead.

## Settings

`RESEND_API_KEY` and `EMAIL_FROM` are required in every `NODE_ENV`; without one the API does not
start and names it. `isResendNeeded` goes. `EmailConfig.resend` is no longer optional, and neither
is the sender of `EmailService`.

## Deleted

`saveEmailToFile` with `email.utils.ts`, `EMAIL_FILES_DIRECTORY`, their two tests, `.emails/` in
`.gitignore`.

## Development

Letters go to their real recipients. To write to nobody, an account is made with a test address of
Resend, `delivered+<name>@resend.dev`; the letter and its link are in the dashboard. Resend refuses
`example.com`, the domain of the demo accounts. Rejected: sending every letter of development to
`MANAGER_EMAIL`, a branch in the code that production never runs.

## Tests

They get a made-up key. `fetch` of the API tests already refuses the internet. The browser tests get
`RESEND_BASE_URL`, which the library reads itself, with a local address where nobody listens.

Test first: the API does not start in development without either variable.

## Order

1. Required settings, the only way of sending, tests.
2. Docs: `README.md` and `.env.example` of the API, the decision about Resend.

Check: `pnpm verify`, `pnpm test:integration`, `pnpm test:e2e`; the API without a key; one letter to
a test address through the running API.
