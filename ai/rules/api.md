# API

For `apps/api` (planned). MY-818 builds only an app that starts and answers `GET /`; the rules below
apply from milestone 2, except this one: the `tsconfig.json` of the API overrides the base with
`module: NodeNext` and `noEmit: false` and adds the decorator options.

## Folders

- `src/modules/<name>/`: one feature, one folder, named in the plural. Files lie flat with their
  role as a suffix; a module has only the files it needs.
- `src/common/`: what Nest creates and features share: modules, guards, filters.
- `src/shared/`: code that does not need Nest's container: setup functions, constants, helpers,
  types.
- The test for the last two: does creating it need the container? Yes means `common`, no means
  `shared`. `shared` imports from neither of the others, `common` never from `modules`.

## Layers

A request goes one way: resolver or controller, service, repository.

- A **resolver or controller** takes checked input, calls one service and returns its result. No
  logic, no queries.
- A **service** holds the logic and the errors. It knows nothing about the request or the response,
  and builds no queries.
- A **repository** holds the queries of its module and nothing else. Other modules do not use it.
- A module reaches another one only through the service exported from its `index.ts`. Two modules
  never depend on each other: pick one direction.

## Input and errors

- Every input is a class checked by class-validator through one global `ValidationPipe`, which drops
  nothing silently: an unknown field is an error.
- Limits that the front ends also show (lengths, the phone format) come from `@swoosh/shared`.
- Every text, number and list in an input has an upper limit.
- Services throw Nest exceptions. No `try` / `catch` without a real way to recover. A message to the
  client never contains a query, a stack or a secret.

## Configuration

- Environment variables are checked at start; the app does not start without a required one, and the
  message names it without its value.
- Code reads them through the config service, never through `process.env`.
- Each variable is listed in `.env.example`. Real `.env` files stay out of git.
- `get<Name>Config` returns options and changes nothing; `setup<Name>(app)` changes the app and
  returns nothing. The entry file and the tests use the same setup.

## Database

- The schema changes only through a migration in git. A merged migration is never edited.
- No query in a loop. Every list has a maximum size. A foreign key and a frequent filter have an
  index.
- Writes that belong together share one transaction.
- Always `await` a Drizzle query: without it the query does not run.

## Security

- Tokens, passwords, cookies and personal data are never logged.

- The rules of login and access arrive with that code.
