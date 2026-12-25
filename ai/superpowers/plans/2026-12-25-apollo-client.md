# Apollo Client and the First Request Plan

**Goal:** the storefront reads categories on the server and in the browser. Linear: MY-886. What a
person sees: [the design](../specs/2026-12-25-storefront-data-design.md).

## Base: the guide of Apollo for Next

[The guide](https://www.apollographql.com/docs/react/integrations/nextjs) gives the setup:
`registerApolloClient` for server components, `ApolloNextAppProvider` in the root layout for client
ones, one client per request on the server. Both are taken as written. Where the plan differs:

- **Server reads go through `use cache`.** The guide says nothing about `use cache` or
  `cacheComponents`; its caching is `fetchOptions.next.revalidate`, the cache of `fetch`. That one
  would keep an answer of GraphQL with errors, which comes with status 200.
- **Browser reads use `useQuery`, not `useSuspenseQuery` or `PreloadQuery`.** Those read while the
  server renders. Personal data is read only in the browser, where the cookie is
  ([decision](../../decisions/2026-12-23-storefront-data.md)), and the server does not call the API
  for a `useQuery`. The guide also advises not to mix the two kinds of data.
- **Files are in `shared/apollo`,** not in `app`.
- **No `@defer` links:** nothing uses `@defer`.

## Tried

Next 16.5.3, `@apollo/client` 4.3.12, `@apollo/client-integration-nextjs` 0.14.5, a production build
against the API of this repository, outside the repository.

| Case                                 | Result                                                  |
| ------------------------------------ | ------------------------------------------------------- |
| `use cache` around `query()`         | Works; the answer is a plain object                     |
| Build with the API                   | Static page, names in the HTML                          |
| Build without the API                | Passes, logs the error; the list is left to the request |
| API back after such a build          | Names at once, the page is static again after renewal   |
| Answer with errors                   | Not kept: every visit asks again                        |
| Error thrown inside `use cache`      | The caller gets no name, message or code, only a digest |
| `notFound()` inside `use cache`      | Shows the 404 screen, with status 200                   |
| Secret                               | Sent by the server; absent from `.next`                 |
| Visitor with a cookie                | The server sends no cookie to the API                   |
| `useQuery` in the browser            | CORS passes; a dead API gives `TypeError`               |
| Missing variable read by next.config | `build` and `typegen` stop and name it                  |

Tried during the build: `next dev`, Apollo under Jest, a session cookie sent by `useQuery`.

## Files, in `apps/web`

| File                                               | What it holds                                                               |
| -------------------------------------------------- | --------------------------------------------------------------------------- |
| `next.config.ts`                                   | `cacheComponents`, `partialPrefetching`; reads both sets of variables       |
| `.env.example`                                     | The three variables                                                         |
| `src/shared/config/env/`                           | `readPublicEnv()`, `readServerEnv()`, their checks and constants            |
| `src/shared/apollo/config/`                        | `server-client` (`query`), `browser-client`, `api-link`                     |
| `src/shared/apollo/server/`                        | The entry of the server: `query`, `readOrNothing`                           |
| `src/shared/apollo/providers/`                     | `ApolloProvider`                                                            |
| `src/shared/apollo/utils/`                         | `toApiFailure`, `fetchWithTimeout`, `readOrNothing`                         |
| `src/shared/apollo/types/`, `constants/`           | `ApiFailure`; its codes and messages                                        |
| `src/features/home/graphql/categories.graphql`     | `query Categories { categories { id name slug } }`                          |
| `src/features/home/api/categories/`                | `getCategories()` around a `use cache` function with `cacheLife('minutes')` |
| `src/features/home/components/server-categories/`  | Server component with the list                                              |
| `src/features/home/components/browser-categories/` | The same list through `useQuery`                                            |
| `src/features/home/components/category-list/`      | The list that both show                                                     |
| `src/tests/`                                       | The categories and stubs that several specs use                             |
| `jest.setup.ts`                                    | What jsdom lacks: `TransformStream` for Apollo, a `fetch` that refuses      |
| `home-screen.tsx`, `app/layout.tsx`                | Both lists in; the provider around the shell                                |

Both clients have `RemoveTypenameFromVariablesLink` before `HttpLink`; the server one gives up after
10 seconds, so that an API that hangs cannot fail a build. `shared/apollo` has two entries, so a
client component cannot import the server one with its secret by accident. `graphql` moves to
`dependencies`.

## How data goes

- **Server:** `ServerCategories` → `getCategories()` → cache; on a miss `query()` → `API_URL`.
  `readOrNothing` catches around the cached function, lets through what Next throws on purpose,
  awaits `connection()` and gives nothing, and the component shows the message. `connection()` keeps
  a failed build or renewal from turning the message into a static page.
- **Browser:** `BrowserCategories` → `useQuery(CategoriesDocument)` → `NEXT_PUBLIC_API_URL`; an
  error goes through `toApiFailure`. While the server renders, it shows a spinner.
- A later read that may answer "not found" calls `notFound()` inside its cached function: the code
  of an error does not survive the way out.

The temporary page reads the same query in both places, which the decision rules out for real pages;
it checks both paths until the catalog replaces it.

## What `cacheComponents` changes

404 and the error screens build and work as before. From now on a page that reads `params`,
`searchParams` or cookies needs `Suspense`, a page left behind is kept hidden with its state, and
`notFound()` in a streamed page answers 200.

## Order

1. Variables: `env.config.ts`, `next.config.ts`, `.env.example`, `turbo.json` (`build.env`), CI.
2. Libraries, both clients, the provider, `toApiFailure`.
3. The query, `getCategories()`, both lists, the home screen.
4. Docs: `ai/map.md`, `ai/rules/react.md` (reading and changing data), the decision (status, limit,
   `use cache`, what a failed read does), README of the app, the stack table of `AGENTS.md`.

Tests first: `env.config` (all set, each missing, not an address), `toApiFailure` (errors of fields,
each code, unknown code, network), `getCategories` (with `query` and `next/cache` stubbed), both
lists and the home screen.

**Check:** the checks of `AGENTS.md`; a build with and without the API; the built site in a browser
with the API on and off and at 360 and 1920 px; the list in the HTML without scripts; the cookie
sent by `useQuery` after a login; no secret in `.next/static`.
