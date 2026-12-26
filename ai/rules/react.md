# React

For `apps/web`, `apps/admin`, `packages/forms` and `packages/ui`.

## Components

- One component per file, and every component in a folder of its own with an `index.tsx`. One that
  belongs to another component lies in a folder inside that one: `button/button-content/`. Other
  components do not import it from there.
- A component with real logic moves it to its own hook and keeps the markup.
- Props are an `interface` in `*.types.ts`. Callbacks are named `on<Action>`, local handlers
  `handle<Action>`.
- React Compiler memoizes: no `useMemo`, `useCallback` or `memo` by hand.
- `condition && <Element />` for optional markup; a number is compared first: `count > 0 &&`.
- A place that a prop may fill falls back to a component: `{cartLink ?? <CartLink />}`. With `&&` it
  would stay empty without the prop.
- A state such as empty, failed or not found is written in place while its markup takes one to three
  lines; a longer one is a component of its own.
- Markup is not kept in a variable next to the `return`: it is written in place or is a component of
  its own.
- What opens and closes takes its state from `useOpen` of `@/shared/hooks`, not from a `useState` of
  its own. A panel with the `popover` attribute takes its id, its `ref` and its closing from
  `usePopover` there.
- List keys are stable ids, not indexes.
- The callback of a `map` in the markup gives one element at once. With a condition or a calculation
  in it, the item is a component of its own.
- An object that a component reads several fields of is taken apart in its first line:
  `const { name, colors } = product`. So is an argument whose fields with their default values make
  the signature long.
- A `className` is typed `string | undefined`, as a class of a CSS module is:
  `className={styles.photo}`, never `styles.photo ?? ''`.
- A blank line stands before and after a group of `useState`.
- A handler or a `ref` callback of one line is written in place or inside the component, not as a
  function above it.
- A component that knows nothing about the shop goes to `ui`, even when one app needs it so far. One
  that knows the shop stays in its app.

## Folders of an app

- `src/app`, `src/features` and `src/shared`, as the
  [decision](../decisions/2026-12-26-front-end-structure.md) says.
- Imports go one way: `app` takes from `features` and `shared`, a feature takes from `shared`, and
  `shared` takes from neither. A feature takes from another one only through its root `index.ts`:
  `@/features/products`.
- In the storefront another feature or folder of `src` is reached through `@/`; inside its own
  feature a file is reached by a relative path.
- Components of a feature, and of a folder of `shared` such as `layout`, lie in its `components/`,
  next to `context/`, `hooks/`, `types/`, `utils/` and `validation/`, never mixed with them. What
  `createContext` gives lies in `context/<name>.context.ts`, its provider in `components/`, the hook
  that reads it in `hooks/`.
- The address of a page comes from `ROUTES` of `shared/config`, never from a string in place.
- A page of the App Router takes its props as `RoutePageProps<'CATALOG_SECTION'>` of
  `@/shared/types`. The path with its `[parameter]` is in `ROUTE_PATTERNS`, in a file of its own
  next to `ROUTES`.
- A control of the catalog changes the address through `useCatalogFilters`, which opens the first
  page of the new list in a transition.
- The parameters of the catalog are read and built by `utils/catalog-address` of `features/catalog`;
  a value that fails its check is dropped. Another page links to a category by `ROUTES.CATEGORY`.

## Requests

- A request is a `.graphql` file in `graphql/` of its feature. Its operations have names that are
  unique in the app.
- `codegen` turns it into `<Name>Document`, with the types of its result and variables, in
  `src/shared/graphql/generated.ts`. That file is not kept in git and is never edited.
- An enum of the schema comes from the same file as an object with a type of the same name:
  `CartItemState.OUT_OF_STOCK`, not `'OUT_OF_STOCK'`.
- A new scalar of the schema gets its type in `codegen.ts`: without it the generator fails.
- Only the storefront has the generator; the admin panel gets it with its first request.

## Data in the storefront

Why: [the decision](../decisions/2026-12-23-storefront-data.md).

- Public data is read on the server: a function in `api/` of its feature with `use cache`,
  `cacheLife` and `queryForCache` of `@/shared/apollo/server`, which leaves a failed read out of the
  cache. It takes nothing that belongs to a visitor.
- The exported function of `api/` gives that cached function to `readOrNothing` of the same entry,
  which catches around the cache: the component gets nothing and shows its message. What Next throws
  on purpose passes through, so a missing record calls `notFound()` inside the cached function.
- Personal data is read with `useQuery` and every change goes through `useMutation`, both in the
  browser and both inside a hook in `queries/` of the feature, one per request:
  `useCurrentUserQuery`, `useLogOutMutation`. The hook turns an error into a message through
  `toApiFailure` of `@/shared/apollo` and names what it returns: `{ logOut, isLoggingOut }`. A
  component never calls `useQuery` or `useMutation` itself.
- A page that reads `params`, `searchParams` or cookies does it under `Suspense`. `notFound()` in a
  streamed page answers with status 200, not 404.

## Personal data

- Nothing personal is rendered on the server or passes through `use cache`: a page is one for all
  visitors. Who has opened it comes from `useSession` of `@/shared/session`, the only reader of
  `me`: `user`, `isLoggedIn`, `isGuest` and the like. What a hook gives is such flat fields, not a
  union of statuses.
- A page of the account lies under `app/account`, whose layout renders it only for a signed-in
  person, so a guest requests nothing of an account.
- Data of a person lives in the Apollo cache, never in `localStorage`. The session empties that
  cache when it ends.

## Forms

- A new form is a list of fields in `constants/` of the feature and `onSubmit`, for `Form` of
  `@swoosh/forms`. `onSubmit` gives the refusal of the mutation hook or nothing. The type of a field
  checks its value; anything more is its `check`, its texts are `messages`.
- The rest of this section is about the forms still on `useForm` of `@/shared/forms` (MY-959):
  `check` gives the codes of the API, `send` the failure of a refusal; a captcha is added by the
  form, with `Captcha`, `useCaptcha` and `sendWithCaptcha`.
- Their checks lie in `validation/` of the feature, one map of texts by field and code. The checks
  and texts of common fields come from `@/shared/forms`.
- React resets a form after its action: every field but a password takes `defaultValue`, or
  `defaultChecked`, from `values`.
- A new `key` gives back the present values without errors: `formKey` and `resetForm`.
- The submit is a `Button` with `isLoading`, so a second press sends nothing.

## State and effects

- The address of the open page comes from `usePathname` and `useSearchParams`, not from
  `window.location`.
- An effect only connects to something outside React and cleans up after itself. A reaction to a
  click belongs in the handler.
- What can be computed while rendering is not state. Props are not copied into state.
- Fetching data is not an effect.
- `localStorage` is read and written through `@/shared/utils`: the browser may block it, and those
  functions do not throw.

## Server and client in the storefront

- A component is a server component until it needs state, an effect or a browser API. `'use client'`
  goes on the smallest part that needs it. One that only puts client components side by side does
  not need it.
- A component that calls a hook has `'use client'` in its own file, also under a parent that has it.
  A hook in `use-<name>.ts` has none, unless a server component reaches its file through an
  `index.ts`.
- The `app` folder of Next holds only routes, layouts, error files and global styles, each a few
  lines long. A screen lies in its feature, the shell of the page in `shared/layout`.
- Secrets and server-only code never reach a client component. A variable starting with
  `NEXT_PUBLIC_` is public.
- Images go through `next/image`, inner links through Next's `Link`. A photo of the API gets a
  `loader` that picks one of its ready copies, so nothing is compressed twice.

## `@swoosh/ui`

- Components know nothing about the shop, the router or the API: they take props.
- A link component is passed in from outside, through `as` (borders: `ai/map.md`).
- A heading is `<Heading level={1}>`, also inside an app: a bare `<h1>` has no styles, and the
  linter refuses it. A look of its own comes through `className`, as `h2.heading { … }`.
- An icon is `<Icon name="..." />`. A new one is added to the list of `Icon`; `lucide-react` is
  imported nowhere else.
- Every component has a story for each variant and state.
- The folder of a component holds the component, its styles, its tests, its stories and an
  `index.tsx`. Types, constants, hooks and helpers lie in `src/types`, `src/constants`, `src/hooks`
  and `src/utils`.

## Accessibility

- Real elements: `<button>` for an action, `<a>` for navigation. A `div` with `onClick` is a
  mistake.
- Every field has a visible label; every other control has a name from its text or `aria-label`.
- A field with an error has `aria-invalid` and points to its message, which stands under the field.
- Everything works from the keyboard, and the focus is visible.
- One `h1` per page, no skipped heading levels. An image has an `alt` that says what is on it; a
  decoration has `aria-hidden` next to its empty `alt`.
- Where the design breaks a contrast rule on purpose, the exception covers that one component and is
  written down.
