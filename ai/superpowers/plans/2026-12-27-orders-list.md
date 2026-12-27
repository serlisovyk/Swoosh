# List of orders (MY-977)

Spec: `../specs/2026-12-27-orders-list-design.md`.

## Choices

- `apps/admin/src/shared/list`: what any list of the panel needs, and only what this one uses: the
  parameters of the address, tabs as links with counts, the search that waits 300 ms, the line "1 to
  20 of 214" with the pages, "nothing found" with its button.
- `apps/admin/src/features/orders`: the request, the parameters of orders and their input for the
  API, the columns and cells, the screen. `OrdersPage` puts it under its heading.
- `useQuery` with `cache-and-network`: new variables drop the answer to the old ones.
- The search field keeps its own text and sends it from an effect with `useEffectEvent`, so it is
  applied to the address as it is by then. It remembers what it sent, to tell its own change of the
  address from a "Back".
- `useTransitions={false}` on `RouterProvider`: in a transition `useQuery` went back and forth
  between the old and the new variables of the address.
- `<ScrollRestoration />` of React Router in the shell: without it a new page of the list would open
  at the numbers of pages.
- A photo is the smallest copy of the API: it is shown 48px wide.
- No new dependency and nothing new in `@swoosh/ui` or `@swoosh/shared`.

## Order

1. `shared/list`, tests first.
2. `features/orders`: the address and the input, the payment and the date, the request, the screen,
   the route. Tests first, on the whole panel with a stubbed API.
3. `README.md` of the panel, `ai/map.md`.

## Checks

Tests of each state, of the address and of a late answer; `pnpm verify`; a browser at 360, 390, 768,
1024 and 1440px against an API with 45 or more orders, by mouse and keyboard, with axe.
