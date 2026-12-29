# Notification bell of the panel (MY-997)

Spec:
[`../specs/2026-12-29-notification-bell-design.md`](../specs/2026-12-29-notification-bell-design.md).
Only the panel and one icon of `@swoosh/ui` change.

## Pieces

- `@swoosh/ui`: the icon `bell`; `MAX_SHOWN_COUNT` leaves through the public index. The number on
  the bell is the `count` of `IconButton`, the list is in `Dialog`: no new component.
- `shared/layout`: `Shell` takes `notificationBell` and renders it once, in a cell of its grid that
  is the corner of the side menu on a desktop and the end of the top bar below 1024px. `StaffGate`
  passes it, not for a guest.
- `features/notifications`: `graphql/` (a fragment, two queries, two mutations), a hook in
  `queries/` for each operation, the texts and links of the events in `constants/`, the components
  `notification-bell`, `notification-list`, `notification-item`. An event that leads to the page
  already open asks for its data anew, in `hooks/`.

## Polling

Apollo does it: `pollInterval` of a minute, and `skipToken` while `useDocumentHidden` says the tab
is hidden. The return to the tab starts the query again with `cache-and-network`, so it asks at
once. No timer and no effect of our own; `refetchOn` would need an event manager on the client of
the whole panel.

## Order

1. The bell with its number: the icon, the query, the polling, the place in the shell.
2. The list: the events, their states, the links, both marks.
3. The browser test, `panel-notifications.e2e.spec.ts`: a request sent while the panel is open
   raises the number after a minute of Playwright's clock, the event opens its page and the number
   falls.
4. Docs: `ai/map.md`, `apps/admin/README.md`.

## Tests

Component tests of the panel on a stubbed API: the number and its name, none for a guest, silence of
a hidden tab, the minute and the return, a failed poll, the end of a session; each state of the
list, the texts and links, both marks and their failures.

## Check

The checks of `AGENTS.md`, the browser tests; by hand in a browser at 1440 and 375px, keyboard only,
zoom 200%, the network log of a hidden tab. Integration tests are not needed: the API is unchanged.
