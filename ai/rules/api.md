# API

For `apps/api`. The rules about layers, input and access apply from the first code they cover. The
`tsconfig.json` of the API adds the decorator options and the alias to the base.

The rest of the API: [the database, files and the journal](api-data.md),
[background jobs, emails and Telegram](api-jobs.md).

## Folders

- `src/modules/<group>/<name>/`: one feature, one folder, named in the plural if it holds many
  things. A group has a `<group>.module.ts`, which `app.module.ts` imports, and an `index.ts`; a
  module never imports the index of its own group. A feature that fits no group, such as `blog`,
  lies in `modules` itself.
- Files of a module lie flat with their role as a suffix; a module has only the files it needs. A
  part with a topic of its own, such as its photos, may have a folder with an `index.ts`.
- `modules/platform/system` shows every layer: a new module follows it. `modules/catalog/categories`
  shows reading for anyone and writing for the administrator.
- `src/scripts/`: commands run by hand on the built app, such as the first administrator.
- `src/common/`: what Nest creates and features share: modules, guards, filters.
- `src/shared/`: code that does not need Nest's container: setup functions, constants, helpers,
  types.
- Types of `src/shared` lie in `src/shared/types/`. A module of `common` or `modules` keeps its
  types in its own folder.
- `@ObjectType()` classes lie in `*.models.ts`; a value set of GraphQL, with its type and
  `registerEnumType`, in `*.enums.ts`.
- A service or a file of helpers that outgrows the limit of lines is split by what its parts do, and
  a part is named after that: `cart-join.service.ts`, `order-letter.utils.ts`. The module exports
  only the services that other modules call.
- One folder of `common` is one topic. Code that only uses a topic does not live in it: the check of
  input is `common/validation`, not a part of `common/errors`.
- The test for `common` and `shared`: does creating it need the container? Yes means `common`, no
  means `shared`. `common` never imports from `modules`. `shared` imports from neither, except
  `shared/setup`, which connects parts of `common` to the app.

## Layers

A request goes one way: resolver or controller, service, repository.

- A **resolver or controller** takes checked input, calls one service and returns its result. No
  logic, no queries.
- A **service** holds the logic and the errors. It knows nothing about the request or the response,
  and builds no queries.
- A **repository** holds the queries of its module and nothing else. Other modules do not use it.
  Functions that build a condition lie in `utils`. A single query is no reason for a second
  repository.
- Options of a library's module lie in `<topic>.config.ts`, as in `telegram.config.ts`; the module
  only passes the settings to them.
- One exception to that: `products` only reads the table of reviews, for the rating, because
  `reviews` already depends on `products`.
- A module reaches another one only through the service exported from its `index.ts`. Two modules
  never depend on each other: pick one direction.
- A method that needs only the id of the user takes `userId`, not the whole `User`; a resolver gives
  it with `@CurrentUser() { id: userId }: User`. A method that needs more of the user takes the id
  out once, at its start.

## GraphQL

- What a front end reads or changes is a query or a mutation. A controller is only for a caller that
  cannot send GraphQL, such as a payment service, and is agreed with the author first.
- The schema is built from classes. Every field names its type in the decorator when TypeScript
  cannot say it: a number, a list, an enum, a nullable value.
- Every field, argument, query, mutation and value set has a `description`, and so does a value
  whose name does not explain it. It says what the name and the type do not: the unit, such as whole
  cents, what null means, who may call the operation, what it refuses. One thing is described with
  the same words everywhere.
- The schema is built in memory at start. Its copy `apps/api/schema.graphql` is kept in git for the
  front ends: after a change of a resolver or of a GraphQL class write it with `pnpm schema:write`
  and commit it. `pnpm test` fails while it is out of date.
- Every list has a bounded page size: nothing else limits the depth or the cost of a query. A list
  with numbered pages takes them from `common/pagination`: its input extends `PaginationInput`, its
  page extends `PageModel` and declares `items`. Its search and order are its own, and the order
  ends with a unique column.
- What a client gets on an error: `ai/superpowers/specs/2026-12-22-graphql-errors-design.md`.

## Input and errors

- Every input is a class checked by class-validator through one global `ValidationPipe`, which drops
  nothing silently: an unknown field is an error.
- Every property of an input class has a validator, `@IsOptional()` included: without one the pipe
  refuses the property as unknown.
- A text field that is trimmed, not empty and limited takes `@TextField(maxLength)` of
  `common/validation`, with `isOptional` when it may be left out. Its `description` goes there too.
- Limits that the front ends also show (lengths, the phone format) come from `@swoosh/shared`.
- An operation takes the id of a record with `@IdArg()` of `common/graphql`, which refuses a wrong
  one.
- Every text, number and list in an input has an upper limit.
- A unique index refuses a duplicate, also between two requests at once; the service turns that
  refusal into `TAKEN` of the field.
- The pipe refuses the NUL character in every input class, so take a text in one, not as a bare
  `@Args('name')`.
- Services throw Nest exceptions; the status gives the code of the error. A new code is added to
  `@swoosh/shared`. No `try` / `catch` without a real way to recover. A message to the client never
  contains a query, a stack or a secret.
- A new constraint of class-validator that means more than `INVALID` gets its line in
  `common/validation`.

## Limits and captcha

- Every query and mutation has the general limit of `common/throttler`: there is nothing to add. The
  server of the storefront passes it with its secret, so what must be limited for it too gets a
  limit of its own, with other numbers than the general one.
- An operation that checks a secret or sends a message has a stricter one, set on its resolver
  method with `@Throttle({ default: { limit, ttl } })`. The two usual ones are in
  `common/throttler`: `FIVE_PER_MINUTE_LIMIT`, as for a login, and `FIVE_PER_FIVE_MINUTES_LIMIT`, as
  for a registration.
- `@Captcha()` stands on `login`, `register` and `createOrder` only. Another public operation, such
  as a form or a password reset, has a stricter limit instead.

## Durations

- A duration is written with `seconds`, `minutes`, `hours` and `days` of `shared/utils`, which give
  milliseconds. Where seconds are wanted, `toSeconds` turns them: `toSeconds(days(30))`.

## Configuration

- Environment variables are checked at start; the app does not start without a required one, and the
  message names it without its value.
- Code reads them through the config service, never through `process.env`. The exceptions are
  `drizzle.config.ts`, which runs outside the app, and the input of a command in `src/scripts`,
  which the app does not need to start.
- A new variable goes to the class in `config.schema.ts`, to `AppEnv`, `.env.example`,
  `jest.setup.ts` and the README. Node loads `.env`, the config module only checks what is there.
- `.env.example` describes each value in words, with an example. Variables of one thing, such as the
  storage, stand together; an empty line separates the groups. Every other list has the order of the
  class: the README, the tests, CI, the other apps and `deploy/`; only `turbo.json` is alphabetical.
  A prefix such as `NEXT_PUBLIC_` does not count. What the class does not have: the image and the
  domain come first, `POSTGRES_PASSWORD` stands where `DATABASE_URL` does, the address of the API
  before `WEB_URL`, the key of the copies after the storage.
- Real `.env` files stay out of git.
- `get<Name>Config` returns options and changes nothing; `setup<Name>(app)` changes the app and
  returns nothing. The entry file and the tests use the same setup.

## Security

- A token of a secret link is stored as a hash. The one of an order is the exception: it is stored
  as it is, since it opens only what lies in the same row and later letters need it again.
- Tokens, passwords, cookies and personal data are never logged.
- Code logs through Nest's `Logger`. The logger censors keys of logged objects and leaves out the
  values of a failed query, but does not read text: no secret and no input goes into a message.

## Access

- Every query and mutation is closed to guests by one global guard. There is nothing to add to close
  a new one.
- Marks on the resolver method, never on the class, change that. `@Public()` of `common/access`
  opens an operation to anyone; `@OptionalUser()` next to it still gives the user. `@Roles()` of
  `modules/identity/users` leaves it to the roles it names, such as `@Roles(USER_ROLE.ADMIN)`;
  without it every signed-in user may call. `@CurrentUser()` of `common/access` gives the signed-in
  user.
- The roles: `USER` has their own account. `MANAGER` runs orders, requests, messages and reviews.
  `ADMIN` does all of that and also categories, products, promo codes, the blog, users and roles.
- A role has no permissions of its own and none includes another: a mark lists every role it lets
  in. The daily work of the shop is `@Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)`, the rest of the
  admin panel `@Roles(USER_ROLE.ADMIN)`.
- The guard runs for queries, mutations and commands of the bot, not for field resolvers, where
  `@Roles()` does nothing: a field that not everyone who reaches its object may read needs its own
  check.
- That a record belongs to the user is checked by the service, with the id of the current user and
  never with one from the input.
