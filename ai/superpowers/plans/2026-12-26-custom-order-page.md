# Custom order page (MY-918)

Spec: [custom order page](../specs/2026-12-26-custom-order-page-design.md).

1. `shared/components/thank-you-card`: the card of `features/contacts` becomes shared and takes its
   text; `ContactPanel` uses it.
2. `features/custom-order`: `graphql/`, `queries/`, `constants/` (fields, conditions),
   `components/custom-order-panel` (blank box, form, card) and `components/custom-order-screen` (the
   static page). `app/custom-order/page.tsx`.
3. The form is `Form` of `@swoosh/forms`; the place of its button comes from the CSS of the page.
   The line about the privacy policy and the checks of a message and of a reply email are shared
   with the contacts.
4. Docs: the map needs nothing new; the storefront README names the page.

Tests next to the components: the page, the panel by session state, checks, what is sent, captcha,
success, refusals, a double press, the shared card. Check: `pnpm verify`, then the built page with
curl and at most two requests to the running API.
