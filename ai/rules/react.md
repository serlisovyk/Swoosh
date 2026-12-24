# React

For `apps/web`, `apps/admin` and `packages/ui`.

## Components

- One component per file. A component with real logic moves it to its own hook and keeps the markup.
- Props are an `interface` in `*.types.ts`. Callbacks are named `on<Action>`, local handlers
  `handle<Action>`.
- React Compiler memoizes: no `useMemo`, `useCallback` or `memo` by hand.
- `condition && <Element />` for optional markup; a number is compared first: `count > 0 &&`.
- List keys are stable ids, not indexes.
- A component that knows nothing about the shop goes to `ui`, even when one app needs it so far. One
  that knows the shop stays in its app.

## Requests

- A request is a `.graphql` file in `graphql/` of its feature. Its operations have names that are
  unique in the app.
- `codegen` turns it into `<Name>Document`, with the types of its result and variables, in
  `src/shared/graphql/generated.ts`. That file is not kept in git and is never edited.
- A new scalar of the schema gets its type in `codegen.ts`: without it the generator fails.
- Only the storefront has the generator; the admin panel gets it with its first request.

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
- A link component is passed in from outside, through `as` (borders: `ai/map.md`).
- An icon is `<Icon name="..." />`. A new one is added to the list of `Icon`; `lucide-react` is
  imported nowhere else.
- Every component has a story for each variant and state.
- The folder of a component holds the component, its styles, its tests, its stories and an
  `index.tsx`. Types, constants, hooks and helpers lie in `src/types`, `src/constants`, `src/hooks`
  and `src/utils`.
- A component that belongs to another one lies in a folder of its own inside that one:
  `button/button-content/`. Other components do not import it from there.

## Accessibility

- Real elements: `<button>` for an action, `<a>` for navigation. A `div` with `onClick` is a
  mistake.
- Every field has a visible label; every other control has a name from its text or `aria-label`.
- A field with an error has `aria-invalid` and points to its message, which stands under the field.
- Everything works from the keyboard, and the focus is visible.
- One `h1` per page, no skipped heading levels. An image has a meaningful `alt`, or an empty one
  when it is decoration.
- Where the design breaks a contrast rule on purpose, the exception covers that one component and is
  written down.
