# Captcha on three forms only

MY-962. The author's decision of 2026-12-26: the captcha stays on sign-in, registration and the
order. The contacts, the custom order, the newsletter and both forms of a forgotten password lose
it, on the site and in the API.

1. `apps/api`: `@Captcha()` leaves `createContactRequest`, `createIndividualOrder`,
   `subscribeToNewsletter`, `requestPasswordReset` and `resetPassword`. Their limit of 5 calls in 5
   minutes from one address stays. The schema is written again.
2. `apps/web`: the four forms and their mutation hooks send no token. The privacy policy says where
   the check is.
3. Docs: the rule about the captcha and the specs of these forms.

Tests: the ones that a request without a captcha is refused go away, the rest send no token. The
check of the captcha itself is in `captcha.spec.ts` and `auth.integration.spec.ts`.
