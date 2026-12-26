# Header, footer and cookie notice

Spec: `ai/superpowers/specs/2026-12-26-header-footer-design.md`.

## Files, in `apps/web`

- `src/shared/config/routes.config.ts`: the new addresses.
- `src/shared/layout/nav-link/`: `NavLink` and the client `CurrentLink` with `usePathname`.
- `src/shared/layout/header/`, `footer/`, `cookie-notice/`; `page-shell/` puts them on the page.
- `src/shared/layout/hooks/use-cookie-notice.ts`.
- `src/shared/utils/`: `readLocalStorage` and `writeLocalStorage`, which do not throw.
- `public/`: the logo, its version for the dark footer and three icons of social networks.

## Choices

- `NavLink` suspends to a plain link: with `cacheComponents` a route with an unknown parameter can
  not prerender the pathname.
- The four parts of the catalog are paths, `/catalog/men`, not a query: the current one is then read
  from the pathname alone.
- Delivery and payment are one page of the design, so Payment is `/delivery#payment`.
- The notice reads `localStorage` through `useSyncExternalStore` with "closed" as the server
  snapshot: nothing in the HTML, no effect that sets state, no cookie read on the server.
- The footer has its links twice, as columns and as an `Accordion`; CSS shows one. A hidden list is
  also hidden from a screen reader, and the page stays static.
- The addresses of the shops move from the API to `@swoosh/shared`, next to the phone and the email:
  the API and the storefront read the same constants.
- `NavLink` looks like a text link by itself; a class given to it, as by an icon button, replaces
  that look.
- The third social network of the footer is Facebook.
- The year of the bottom line is written in place: a prerender can not read the clock.

## Order and tests

1. `NavLink`: the current page, a page inside it, another page.
2. Header: the names and addresses of its links, the logo.
3. Footer: the columns, contacts, social links.
4. Cookie notice: shown, closed, stays closed, a storage that throws, nothing on the server.
5. `PageShell` puts them around the page.
6. In the browser at 1920, 768, 390 and 360: the design, the keyboard, the reload, the production
   build.
