# React: data and forms

For `apps/web`, `apps/admin` and `packages/forms`. Components, folders, state and accessibility are
in [react.md](react.md).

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
