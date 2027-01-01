# What the storefront checks itself and what CI checks

Date: 2026-12-24 · Status: accepted

## Context

The storefront reads values that a person can change by hand, and its pages need checks that Jest in
jsdom cannot do.

## Decision

- Search and filters live in the URL, as [No state manager](2026-12-23-no-state-manager.md) says,
  and the site reads them without a state library.
- The site checks three things itself, with small functions of its own: the environment variables,
  the parameters of the URL and what it reads from `localStorage`.
- Cookies and answers of the API are not checked: the API writes both, and the types of the answers
  come from its schema.
- CI runs Playwright with axe and Lighthouse on the built pages: this needs a real browser.

Rejected:

- nuqs: reading a few parameters does not need a library.
- zod: [class-validator instead of zod](2026-12-22-class-validator-over-zod.md) keeps it out, and a
  few checks do not bring it back.

## Consequences

- A value of the URL or of `localStorage` that does not pass its check is ignored.
