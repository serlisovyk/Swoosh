# Newsletter form

MY-919. Spec: [newsletter form](../specs/2026-12-26-newsletter-form-design.md).

1. `packages/ui`: the `dark` variant of `Input`, a bordered field on a dark background with its
   label only for a screen reader; test and story; the token `--color-light-red` for its error.
2. `packages/forms`: the color of the failure of a form can be set by `--form-failure-color`; the
   variant of a textarea takes its type from `Textarea`.
3. `apps/web`, `features/newsletter`: the mutation hook, the list of one field, `NewsletterForm`
   with the thanks, the consent line.
4. `shared/layout`: `PageShell` and `Footer` get the form as the slot `newsletterForm`, as the
   header gets `cartLink`; without it the footer has no block. The root layout passes it.
5. Docs: map, README of the storefront and of `ui`.

Tests: `newsletter-form.spec.tsx` (errors, what is sent, thanks, repeated email, refusals, double
press, link), `footer.spec.tsx` (with and without the form). Check: `pnpm verify`, the list of
routes of `next build` and the scripts of static pages before and after.
