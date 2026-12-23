# No state manager

Date: 2026-12-23 · Status: accepted, not built

## Context

A shop has a cart, favorites, filters and a signed-in user, which many projects keep in a global
store.

## Decision

Each kind of state has its own place, and none of them is a store:

| State                                    | Where                      |
| ---------------------------------------- | -------------------------- |
| Data of the API, the cart of a guest too | The cache of Apollo Client |
| Filters, sorting and the page of a list  | The address of the page    |
| Values and errors of a form              | The form                   |
| An open dialog, menu or tab              | `useState`                 |
| Favorites of a guest                     | `localStorage` and a hook  |

Rejected:

- Zustand or Redux: only the favorites of a guest would be left for them.

## Consequences

- A link to a filtered list works, and so does the back button.
- Data of the API is never copied into another state.
- After a login the favorites of the guest are sent to the API and removed from the browser.
