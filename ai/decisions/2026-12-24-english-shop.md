# The shop speaks English only

Date: 2026-12-24 · Status: accepted

## Context

The Figma design is in Russian, and so were the first letters, dates and labels. Prices are in
dollars, and the project is a portfolio that anyone should be able to read.

## Decision

- Everything a person sees is in English: the storefront, the admin panel, letters, stories. The
  design still decides the look; its Russian texts, and those quoted in tasks, are translated, not
  copied.
- Dates and prices are formatted for `en-US`: `December 24, 2026`, `$1,299`.
- `@swoosh/ui` holds no Cyrillic fonts, and the storefront does not preload them. A person may still
  type in any alphabet: `next/font` loads the Cyrillic letters when a page has them, the admin panel
  shows them in the font of the system.
- Tasks, reports and the chat with the author stay in Russian.

Rejected:

- Two languages with a switch: every text, letter and page address would exist twice, and nobody
  asked for the second one.

## Consequences

- An English text can be longer or shorter than the one in the design: a page is checked with its
  real text.
- A second language later means a library for translations and a new decision.
