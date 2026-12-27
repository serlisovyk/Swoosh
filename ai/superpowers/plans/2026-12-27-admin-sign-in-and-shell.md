# Admin panel, stage 1: sign-in and shell

[Spec](../specs/2026-12-27-admin-panel-design.md), "Stage 1". Three tasks, each its own branch, in
this order. A branch starts after the one before it is merged. Every step is a test seen failing,
then the code, then a commit.

**Goal:** the staff signs in to the panel and sees its shell; everyone else is told why they do not.

**Approach:** React Router 8 with routes as an object. The root `loader` asks Apollo for `me` and
returns who is here; the shell shows the page, "No access" or a failure. Sign-in is a form of
`@swoosh/forms`.

## Constraints

- New libraries: `react-router` ^8.5.5 only. It gets a row in the stack of `AGENTS.md`, as approved
  in the spec. Apollo Client and the GraphQL generator are in the stack; their versions move from
  `apps/web` to the catalog, since two apps take them now.
- No new package. Nothing of the storefront changes for a visitor.
- Colors and components from `@swoosh/ui`; texts in English.
- The session, not the panel, protects the data: the API already refuses who may not read.

## What was tried before the plan

In a throwaway folder, with the versions above:

- The guard, the redirect with the address, the retry and the end of a session work with
  `createMemoryRouter`. A change of the query in the address asks `me` no second time: the answer
  comes from the cache of Apollo.
- React Router builds a `Request`, which jsdom does not have. Jest needs an environment of its own
  that adds `Request`, `Response`, `Headers`, `AbortController`, `AbortSignal`, `TextEncoder` and
  `TransformStream` of Node to jsdom. `setupFiles` is not enough: it cannot reach them.
- `import.meta.env` is empty in Jest. SWC turns it into `process.env` with
  `jsc.transform.optimizer.globals.vars: { 'import.meta.env': 'process.env' }`.

## Task 1: what both front ends share

`packages/shared`, `apps/web` and one constant of `apps/api`. The storefront behaves as before.

| `@swoosh/shared` gets                                                          | From                                  |
| ------------------------------------------------------------------------------ | ------------------------------------- |
| `API_FAILURE_CODE`, `ApiFailure`, `ApiFailureCode`                             | `shared/apollo` of the storefront     |
| `createApiFailure(code: ApiFailureCode): ApiFailure`                           | `createFailure` there                 |
| `readApiFailure(extensions: Record<string, unknown> \| undefined): ApiFailure` | the rest of `toApiFailure`            |
| `isInnerAddress(address: string): boolean`                                     | `RETURN_ADDRESS_PATTERN`              |
| `CAPTCHA_TOKEN_HEADER`                                                         | the storefront and the API            |
| `readPageNumber(value: string \| null, lastPage: number): number`              | `shared/utils` of the storefront      |
| `PAGE_NUMBER_MAX`                                                              | catalog, blog, orders and the API     |
| `readVariable(name: string, value: string \| undefined): string`               | `shared/config/env` of the storefront |
| `readOrigin(name: string, value: string \| undefined): string`                 | there too                             |

1. `readApiFailure`, with its texts. Tests, moved from `api-failure.utils.spec.ts`: each code gives
   its message; an unknown code and `undefined` give `INTERNAL`; `fields` and `retryAfter` are kept;
   `fields` with an unknown code are dropped.
2. `toApiFailure(error: unknown): ApiFailure` stays in the storefront and only tells the two cases
   apart: not a `CombinedGraphQLErrors` is `UNAVAILABLE`, anything else goes to `readApiFailure`.
   The index of `shared/apollo` passes on `API_FAILURE_CODE` and `ApiFailure`, so 43 files that
   import them stay as they are.
3. `isInnerAddress`. Tests: `/orders?page=2` is inside; an empty string, `orders`, `//evil.example`,
   `/\evil.example`, `https://evil.example` and an address with a line break are not.
   `readReturnAddress` of the storefront uses it.
4. `CAPTCHA_TOKEN_HEADER`: the two constants become one. Check `pnpm test:integration`.
5. `readPageNumber` with its tests, and one limit of 10 000 pages, `PAGE_NUMBER_MAX`, for the
   catalog, the blog, the orders and `PaginationInput` of the API. The catalog keeps its own reading
   of the page: a number past the limit opens the first page there. The limit of the favorites is
   counted from their number and stays.
6. `readVariable` and `readOrigin`. Tests: a missing or empty value is named; an http and an https
   address give their origin; any other value is refused without being printed. `readHeaderValue`
   stays in the storefront: only its server sends a secret.
7. `ai/map.md`: the row of `packages/shared`.

## Task 2: sign-in

### First: what moves to `@swoosh/ui`

The panel needs both, and neither knows the shop. A visitor of the storefront sees no change.

| `@swoosh/ui` gets | From                         |
| ----------------- | ---------------------------- |
| `LoadFailure`     | `shared/components` there    |
| `useOpen`         | `shared/hooks` of storefront |

`LoadFailure` gets a story and a test, with the check of accessibility, as its neighbours; the test
of `useOpen` moves with it. The storefront imports both from `@swoosh/ui`, and the rule on `useOpen`
in `ai/rules/react.md` names the package.

### Files in `apps/admin`

| File                                              | What it does                                                |
| ------------------------------------------------- | ----------------------------------------------------------- |
| `codegen.ts`, `.env.example`                      | As in the storefront                                        |
| `jest.environment.ts`, `jest.setup.ts`            | See above; a test has no network                            |
| `src/main.tsx`                                    | Makes the client and the router, renders `App`              |
| `src/app/`                                        | `App`: Apollo, router, `Toaster`; `createRoutes(client)`    |
| `src/pages/sign-in-page`, `src/pages/orders-page` | The two pages                                               |
| `src/features/auth/`                              | `LoginForm`, `NoAccess`, `LogOutButton` and their mutations |
| `src/shared/apollo/`                              | `createApiClient`, `toApiFailure`                           |
| `src/shared/config/`                              | `readEnv()`, `ROUTES`                                       |
| `src/shared/session/`                             | The query `CurrentUser`, the loaders, the return address    |
| `src/tests/`                                      | Only the helpers that these tests use                       |

`@/` is the folder `src`, as in the storefront. `turbo.json` declares `VITE_*`; `dev` of the panel
runs with `codegen:watch`; the type check waits for `codegen`. `.gitignore` gets the generated file.

### Interfaces

```ts
readEnv(): { apiUrl: string; webUrl: string; turnstileSiteKey: string }
// VITE_API_URL, VITE_WEB_URL, VITE_TURNSTILE_SITE_KEY

createApiClient(apiUrl: string, onSessionEnd: () => void): ApolloClient
createRoutes(client: ApolloClient): RouteObject[]

interface StaffAccess {
  user?: CurrentUser // id, name, email, role
  failure?: ApiFailure
}
loadStaffAccess(client: ApolloClient, request: Request): Promise<StaffAccess | Response>
loadSignIn(client: ApolloClient, request: Request): Promise<Response | null>
```

`ROUTES`: `HOME: '/'`, `ORDERS: '/orders'`, `SIGN_IN: '/sign-in'`.

### Steps

1. **Setup:** packages, `@/`, generator, environment of Jest. `readEnv` names a variable that is
   missing or is not an http address. The present test of the page still passes.
2. **Client:** `createApiClient` sends the cookie. On `UNAUTHORIZED` with a user in the cache it
   empties the cache, shows "Your session has ended. Sign in again." and calls `onSessionEnd`, which
   in `main.tsx` is `router.revalidate()`. Tests: with a user, once; without one, as after a wrong
   password, nothing happens.
3. **Guard:** the root route with `loadStaffAccess`. Tests, on the whole router:
   - a manager and an administrator get the page; `/` leads to `/orders`;
   - `UNAUTHORIZED` at `/orders?page=2` opens `/sign-in?returnTo=%2Forders%3Fpage%3D2`;
   - a buyer sees "No access" with their email and "Log out", and no menu;
   - the API is down: "The shop cannot be reached. Check the connection and retry." and "Try again",
     which opens the page once the API answers. Nobody is sent to the sign-in;
   - an error while rendering shows "Something went wrong" and "Reload the page".
4. **Sign-in:** the fields email and password, a link "Forgot password?" to
   `<webUrl>/forgot-password`, the captcha. A success puts the user into the cache and opens the
   return address. Tests:
   - the request carries the input and the token of the captcha;
   - `returnTo=/orders?page=2` is opened after it; `//evil.example` and no address open `/`;
   - a buyer signs in and gets "No access", not the form again;
   - "Wrong email or password.", too many attempts, a refused captcha, no API: announced, the email
     stays, the password goes;
   - a signed-in person who opens `/sign-in` goes on at once;
   - with the API down the form is still there.
5. **Log out:** the session ends, the cache is emptied, `/sign-in` opens without a return address. A
   refusal shows a toast, and the person stays where they were.
6. **Docs:** the row of React Router in `AGENTS.md` and the version in its decision; "built in both"
   in the decision on closed pages; `README.md` of the panel with its variables; `ai/map.md`.

## Task 3: shell

| File in `apps/admin/src`    | What it does                                                              |
| --------------------------- | ------------------------------------------------------------------------- |
| `shared/layout/`            | `Shell`, `SideMenu` with `UserPanel`, `TopBar` with `Drawer`, `Logo`      |
| `shared/components/`        | `AppLink`, the link of the router for `as`; `Page`, a title and a heading |
| `pages/not-found-page`      | "Page not found" inside the shell, with a link to the start               |
| `app/components/staff-gate` | Puts the page of a member of the staff into `Shell`                       |

- `Shell` takes `user`, `logOutButton` and `children`: `shared` may not import a feature.
- The menu is a constant: groups with a title and links with `label`, `href` and `icon`. Now it is
  "Sales" with "Orders". A list of roles is added to a link with the first section that a manager
  may not open: today there is none.
- The links of the menu are `NavLink` of React Router, which marks the open section itself.
- `Screen` stays for what opens outside the shell and draws its title through `Page`.
- The logo is a copy of the one of the storefront, in `public`.

1. **Menu:** tests: "Orders" is there, and is the current page at `/orders`; the name, or the email
   when there is none; "Administrator" or "Manager"; "Log out".
2. **Narrow screen:** below 1024px a bar with the logo and "Open menu"; the same menu in `Drawer`.
   Tests: it opens by the button and closes after a link is pressed. That the focus returns to the
   button is checked in the browser.
3. **Not found:** test: `/nothing` shows it with the menu around.
4. **Docs:** `ai/map.md`.

## Check

- `pnpm verify` after every task; `pnpm test:integration` and `pnpm test:e2e` after task 1: it
  touches the captcha of the API and the forms of the storefront.
- In the browser after tasks 2 and 3, with a local API and the test key of the captcha, at 360, 390,
  768, 1024 and 1440 px, by mouse and by keyboard: administrator, manager, buyer, nobody, the API
  stopped, the session deleted from the database while the page is open.
- Signing in and out in the storefront changes the panel after its next request, and the other way.
