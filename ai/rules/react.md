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
- What opens and closes takes its state from `useOpen` of `@swoosh/ui`, not from a `useState` of its
  own. A panel with the `popover` attribute takes its id, its `ref` and its closing from
  `usePopover` of `@/shared/hooks`, and has `tabIndex={-1}`: a press on a text inside it then leaves
  the focus in the panel, which would close otherwise.
- List keys are stable ids, not indexes.
- The callback of a `map` in the markup gives one element at once. With a condition or a calculation
  in it, the item is a component of its own.
- An object that a component reads several fields of is taken apart in its first line:
  `const { name, colors } = product`. So is an argument whose fields with their default values make
  the signature long.
- What goes on whole goes on as `{...field}`, not prop by prop. Keys that the component below does
  not know are taken out first.
- A `className` is typed `string | undefined`, as a class of a CSS module is:
  `className={styles.photo}`, never `styles.photo ?? ''`.
- A blank line stands before and after a group of `useState`.
- A handler or a `ref` callback of one line is written in place or inside the component, not as a
  function above it. A longer one is a function `handle<Action>` inside the component or in a hook,
  never a body in the markup.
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
- A page that search engines show has a title, a description and one address from
  `createPageMetadata` of `@/shared/utils`, breadcrumbs as `PageBreadcrumbs` of
  `@/shared/components`, and its path in the sitemap of `features/sitemap`. The title and
  description of a page that the panel changes come from `getPageTexts` of `@/shared/page-titles`.
- Any other page has `metadata` of `HIDDEN_PAGE_METADATA` of `shared/config` and its own `title`,
  the words of its heading. The account keeps the first in its layout; each of its pages adds the
  title.
- A page of the App Router takes its props as `RoutePageProps<'CATALOG_SECTION'>` of
  `@/shared/types`. The path with its `[parameter]` is in `ROUTE_PATTERNS`, in a file of its own
  next to `ROUTES`.
- A control of the catalog changes the address through `useCatalogFilters`, which opens the first
  page of the new list in a transition.
- The parameters of the catalog are read and built by `utils/catalog-address` of `features/catalog`;
  a value that fails its check is dropped. Another page links to a category by `ROUTES.CATEGORY`.
- A link of the panel is `AppLink`, also for `mailto:`, `tel:` and an outside address; one that
  opens a page of the storefront is `SiteLink` with its `path`. The linter refuses a bare `<a>`
  there. Only `AppLink` imports `Link` of `react-router`.

## Requests

- A request is a `.graphql` file in `graphql/` of its feature. Its operations have names that are
  unique in the app.
- `codegen` turns it into `<Name>Document`, with the types of its result and variables, in
  `src/shared/graphql/generated.ts`. That file is not kept in git and is never edited.
- An enum of the schema comes from the same file as an object with a type of the same name:
  `CartItemState.OUT_OF_STOCK`, not `'OUT_OF_STOCK'`.
- A new scalar of the schema gets its type in `codegen.config.ts` of the root: without it the
  generator fails.
- Both apps run the generator with that one file, each for its own requests.

## Data in the admin panel

- The root `loader` asks who is here before a page opens: `loadStaffAccess` of `@/shared/session`.
- `RouterProvider` has `useTransitions={false}`. In a transition `useQuery`, with variables taken
  from the address, goes back and forth between the old and the new ones and asks the API each time.
- A change goes through `useMutation` inside a hook in `queries/` of its feature, as in the
  storefront.
- What an object was at some time, such as the author of a journal entry, is asked for without its
  `id`: by the `id` Apollo keeps one copy, and every entry would show the name read last.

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
- A request past GraphQL, such as a file sent to the storage, is a function in `api/` too, not in
  `utils/`. A hook imports it from its folder, `../api/review-photos`: `api/index.ts` leads to code
  of the server.
- When `api/` has several requests, each lies in its own folder with its test and an `index.ts`:
  `api/articles/articles.api.ts`. A single request lies in `api/` itself.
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

- A form is a list of fields in `constants/` of the feature and `onSubmit`, for `Form` of
  `@swoosh/forms`. `onSubmit` gives the refusal of the mutation hook, the saved values or nothing.
- The type of a field comes from `FIELD_TYPE` of the package, never from a string in place.
- Neither the list nor the default values are written in the component. A list that depends on data
  is built by a function in `utils/` of the feature: `createCheckoutFields`. Markup in a list is a
  component: `label: <ConsentLabel />`.
- The type of a field checks its value; anything more is its `check`, a function in `validation/` of
  the feature, and its texts are `messages`. What several features share, such as the consent field
  and the check of a name, is in `@/shared/forms`.
- A text field that is made from another one, such as an address from a name, names it in `follows`:
  it follows until the person edits it.
- A new `key` gives back the present values without errors: `formKey` and `resetForm`.
- The layout of a form comes through `className` of the form, its groups, fields and button. A rule
  that changes the `<form>` itself is written `form.form`, so it wins over the rule of the package.

## State and effects

- The address of the open page comes from `usePathname` and `useSearchParams`, not from
  `window.location`.
- An effect only connects to something outside React and cleans up after itself. A reaction to a
  click belongs in the handler.
- Next keeps a page alive after it was left. A flag that must go out by then, such as "sent", comes
  from `useVisitFlag` of `@/shared/hooks`.
- What can be computed while rendering is not state. Props are not copied into state.
- Fetching data is not an effect.
- The storages of the browser are reached through `localStore` and `sessionStore` of `@swoosh/ui`,
  one utility for both apps: the browser may block them, and it does not throw.

## Server and client in the storefront

- A component is a server component until it needs state, an effect or a browser API. `'use client'`
  goes on the smallest part that needs it. One that only puts client components side by side does
  not need it.
- A component that calls a hook has `'use client'` in its own file, also under a parent that has it.
  A hook in `use-<name>.ts` never has it. When the build asks for it, a server component reaches the
  hook through an `index.ts`: import the component from its own folder instead, as the root layout
  takes `SessionProvider` from `@/shared/session/providers`.
- A query that a feature exports waits with `fetchPolicy: 'standby'`. The server does not have
  `skipToken`, and from `cache-only` Apollo sends no request when the policy changes.
- The `app` folder of Next holds only routes, layouts, error files and global styles, each a few
  lines long. A screen lies in its feature, the shell of the page in `shared/layout`.
- Secrets and server-only code never reach a client component. A variable starting with
  `NEXT_PUBLIC_` is public.
- Images go through `next/image`, inner links through Next's `Link`. A link that may lead inside or
  outside, as in the text of an article, is one `Link` too, with `target` added for an outside page.
  A photo of the API gets a `loader` that picks one of its ready copies, so nothing is compressed
  twice.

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

- Real elements: `<button>` for an action, a link for navigation. A `div` with `onClick` is a
  mistake.
- Every field has a visible label; every other control has a name from its text or `aria-label`.
- A field with an error has `aria-invalid` and points to its message, which stands under the field.
- Everything works from the keyboard, and the focus is visible.
- One `h1` per page, no skipped heading levels. An image has an `alt` that says what is on it; a
  decoration has `aria-hidden` next to its empty `alt`.
- Where the design breaks a contrast rule on purpose, the exception covers that one component and is
  written down.
