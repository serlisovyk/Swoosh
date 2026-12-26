# The current user (MY-901)

[Spec](../specs/2026-12-26-current-user-design.md).

## Choices

- `shared/session`: `SessionProvider` in the root layout holds the only `useQuery` of `me`, with
  `ssr: false`; `useSession` gives `user`, `isLoading`, `isLoggedIn`, `isGuest`, `errorMessage` and
  `retry`. No state manager.
- Roles are not in the session: nothing in the storefront depends on one. A place that does adds
  `role` to the query and a field such as `isAdmin`.
- The requests are hooks in `queries/`: `useCurrentUserQuery`, `useLogOutMutation`.
- An `ErrorLink` of `shared/apollo` ends the session on `UNAUTHORIZED` while `me` is in the cache. A
  wrong password is the same code, but comes from a guest, whose cache has no `me`.
- The session ends in one function, `endSession`: `clearStore` and a new read of `me`. `resetStore`
  would also repeat the requests of the account as a guest.
- After a log out the guard sends the guest to the sign-in, like any other guest.
- `features/account`: the layout with the guard and the screen with the log out.
- `Toaster` is mounted in the root layout.

## Order

1. The return address.
2. The session, its end on `UNAUTHORIZED`, the toaster.
3. The links of the header and of the menu.
4. The layout and the page of the account.
5. The log out.
6. `ai/map.md`, `ai/rules/react.md`, the status of the decision.

## Tests

- The return address: paths inside, foreign addresses, the tricks of the URL parser.
- The provider with a real Apollo client and a stand-in link: the four states, one request, the
  retry, one message for several refused requests, none for a guest.
- The header and the menu as a guest and as a signed-in person.
- The layout: skeleton, redirect of a guest without account requests, unavailable, content.
- The log out: success and failure.

## Check

`pnpm verify`; the storefront on port 3191 with curl.
