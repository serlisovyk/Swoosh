# React

For `apps/web`, `apps/admin` and `packages/ui` (the last two planned, MY-820, MY-822).

## Components

- One component per file. A component with real logic moves it to its own hook and keeps the markup.
- Props are an `interface` in `*.types.ts`. Callbacks are named `on<Action>`, local handlers
  `handle<Action>`.
- React Compiler memoizes: no `useMemo`, `useCallback` or `memo` by hand.
- `condition && <Element />` for optional markup; a number is compared first: `count > 0 &&`.
- List keys are stable ids, not indexes.
- A component that both front ends need goes to `ui`; one that a single app needs stays in the app.

## State and effects

- An effect only connects to something outside React and cleans up after itself. A reaction to a
  click belongs in the handler.
- What can be computed while rendering is not state. Props are not copied into state.
- Fetching data is not an effect.

## Server and client in the storefront

- A component is a server component until it needs state, an effect or a browser API. `'use client'`
  goes on the smallest part that needs it.
- Files in the `app` folder of Next stay thin: they compose components and hold no logic.
- Secrets and server-only code never reach a client component. A variable starting with
  `NEXT_PUBLIC_` is public.
- Images go through `next/image`, fonts through `next/font`, inner links through Next's `Link`.

## `@swoosh/ui`

- Components know nothing about the shop, the router or the API: they take props.
- A link component is passed in from outside (borders: `ai/map.md`).
- Every component has a story for each variant and state.

## Accessibility

- Real elements: `<button>` for an action, `<a>` for navigation. A `div` with `onClick` is a
  mistake.
- Every field has a visible label; every other control has a name from its text or `aria-label`.
- A field with an error has `aria-invalid` and points to its message.
- Everything works from the keyboard, and the focus is visible.
- One `h1` per page, no skipped heading levels. An image has a meaningful `alt`, or an empty one
  when it is decoration.
- Where the design breaks a contrast rule on purpose, the exception covers that one component and is
  written down.
