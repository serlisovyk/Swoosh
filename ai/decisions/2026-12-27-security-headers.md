# The storefront sends security headers, without a policy for scripts

Date: 2026-12-27 · Status: accepted

## Context

Next sends no security headers of its own and names itself in `X-Powered-By`.

## Decision

- Every page forbids framing, guessing of content types, and the camera, the microphone and the
  location. A foreign site gets only the origin in `Referer`. `X-Powered-By` is off.
- There is no `script-src`. Next puts inline scripts into its pages, so a policy that helps needs a
  nonce, and a nonce makes every page dynamic. The home page, the catalog and the articles are
  prepared in advance, and that is worth more here.

Rejected:

- `script-src 'unsafe-inline'`: it stops almost nothing.

## Consequences

- Text from outside is never put into a page as HTML: React escapes it, and Markdown is rendered
  without raw HTML.
- The headers are in `apps/web/next.config.ts`. The admin panel sends the same ones, from
  `apps/admin/vercel.json`, and forbids indexing.
