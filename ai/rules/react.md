# React

For `apps/web`, `apps/admin`, `packages/forms` and `packages/ui`. Requests, data, forms and the line
between server and client are in [react-data.md](react-data.md).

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
