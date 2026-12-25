# Data in the Storefront

Date: 2026-12-25 · Linear: MY-886

What a visitor gets and what an operator sets when the storefront reads the API.

## The temporary home page

It shows the names of the categories twice, until the catalog replaces it: the list read on the
server and the list read in the browser. Each has its own heading.

| State                      | Read on the server                    | Read in the browser               |
| -------------------------- | ------------------------------------- | --------------------------------- |
| The API answers            | The names, already in the HTML        | A spinner, then the names         |
| No categories              | "No categories yet."                  | "No categories yet."              |
| The API is down or refuses | "The categories could not be loaded." | The message of that kind of error |

With the API back, the next visit shows the names: nothing has to be restarted.

## Freshness

- What the server reads is kept for every visitor and renewed after a minute; after an hour without
  a visit the next one waits for a fresh answer.
- An answer with an error and an API that does not answer are never kept.
- An API that does not answer the server of the site within 10 seconds counts as down.
- A page built while the API was up is plain HTML. Built without it, the list arrives in the same
  response but needs scripts to appear, until the first renewal with the API up.
- When the API goes down, a page older than a minute shows the message instead of the old list.

## Errors of the API

The browser gets one of these codes: a code of the API (`ERROR_CODE` of `@swoosh/shared`), or
`UNAVAILABLE` when no answer of GraphQL arrived. With it come the errors of fields and the seconds
to wait, when the API sends them.

| Code                | Message                                                     |
| ------------------- | ----------------------------------------------------------- |
| `FORBIDDEN`         | You do not have access to this.                             |
| `UNAUTHORIZED`      | Sign in to continue.                                        |
| `NOT_FOUND`         | We could not find this.                                     |
| `TOO_MANY_REQUESTS` | Too many requests. Try again a little later.                |
| `UNAVAILABLE`       | The shop cannot be reached. Check the connection and retry. |
| any other           | Something went wrong. Try again.                            |

A read on the server has one message: a build for production passes no detail of an error to the
page.

## Environment

| Variable              | Read by            | Value                                    |
| --------------------- | ------------------ | ---------------------------------------- |
| `NEXT_PUBLIC_API_URL` | browser, at build  | Address of the API that a visitor calls  |
| `API_URL`             | server of the site | Address of the API that the server calls |
| `WEB_SERVER_SECRET`   | server of the site | The same value as in the API             |

All three are required: without one, `dev`, `build`, `start` and `typecheck` stop and name it. Of an
address only the origin is used. The secret never reaches the browser, and a request of the server
carries no cookie of a visitor.
