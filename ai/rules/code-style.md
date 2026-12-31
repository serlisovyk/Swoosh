# Code Style

For every package. Formatting: no semicolons, single quotes, trailing commas, two spaces, 80
characters wide. The formatter and the linter enforce what they can; the rest is checked in review.

## General

- Simple and direct code over clever code. An abstraction appears when it removes real repetition,
  not in advance.
- The simplest version that does the task is written first. A protection, an option, a script or a
  configuration file is added for a need that exists today and that can be named, not because a
  library offers it or a large project would have it.
- Names are whole words: `context`, not `ctx`; no one-letter names. A function is a verb, a value is
  a noun, a boolean starts with `is`, `has`, `can` or `should`.
- A boolean parameter says what is so, not what is left out, and no caller has to turn it over:
  `useFavoriteIdsQuery(isLoggedIn)`, not `isSkipped` with `!user` in the call.
- The result of a request is named by what it holds: `categoryProducts`, not `found`, `result` or
  `data`.
- Early `return` instead of nested `if`. A function that may give nothing leaves with a bare
  `return` and is typed `string | undefined`. No nested ternaries, no `??` inside a ternary, no
  ternary that is itself returned: use a guard.
- A long condition, a calculation or an awaited value gets a named `const` before the `return`.
- A limit, a repeated value, a regular expression and an object of fixed values, such as
  `NO_ORDER_FILTERS`, are named constants, not literals in the middle of the code. A text of an
  error or a log used once is written in place; a subject of a letter and an identifier, such as a
  key, a path or the name of a job, stay constants.
- **No comments in code**: TypeScript, TSX, CSS, tests and configuration files. Names and small
  functions say what the code does; a lasting reason goes to a rule, `ai/map.md` or a decision
  record. The exceptions are the version after a pinned action in a GitHub workflow, which update
  tools read, and the date and reason of an entry of `audit.ignore`.
- What a hook or a request gives is a named `const` first; a comparison with it is the next step:

  ```ts
  const pathname = usePathname()

  const isHome = pathname === ROUTES.ACCOUNT
  ```

- Blank lines separate the steps of a function: read, compute, write; in a test: arrange, act,
  expect. A value that is taken apart and a value computed from it are two steps:

  ```ts
  const { name, cause } = value

  const loggedCause = cause ? { cause: toLoggedError(cause) } : {}
  ```

- In a `Dockerfile` a blank line stands between instructions; `COPY` lines of one step, or `RUN`
  lines of one step, stay together. In an ignore file it stands between the topics.

- A `const { … }` that takes several lines, such as props or the result of a hook, has a blank line
  before and after it.

- Exported functions, components and hooks are function declarations; arrow functions are for
  callbacks and small local helpers. A callback with one call takes one line when it fits:
  `act(() => toast.error('Failed'))`. A local helper that does not fit on one line is a `function`
  with braces: no `const change = () =>` with its body on the next line.
- `async` / `await`, and no promise left without `await`.

## TypeScript

- Strict options stay on. An element read by index may be `undefined`: handle it, do not assert it
  away.
- No `any`, no `as` to silence the compiler, no `@ts-ignore`. Unknown data is `unknown` and is
  narrowed by a check. `as const` is fine.
- `interface` for the shape of an object, `type` for unions and derived types.
- An object shape in a signature or a field has a name; it is not written inline, also inside
  `Promise<…>`. The `params` of a page come from its route: `RoutePageProps<'ARTICLE'>['params']`. A
  type with something added is an `interface` that extends it, not `Type & { … }`. A part of a type
  is named in the types file too: `OrderActionTarget`, not `Pick<OrderData, 'id'>` in the signature.
- No `enum`: an `as const` object and a union type derived from it. Its keys are UPPER_SNAKE_CASE,
  as its name: `TOAST_TYPE.SUCCESS`, not `TOAST_TYPE.success`. A GraphQL enum is such an object
  passed to `registerEnumType`, with the object in `@Field(() => SIZE)`.
- A code that such an object lists is taken from it, also from `@swoosh/shared`:
  `FIELD_ERROR_CODE.REQUIRED`, not `'REQUIRED'`.
- The keys of any other constant whose fields are read by name are UPPER_SNAKE_CASE too:
  `SIGN_IN_LINK.HREF`. A constant that is passed on whole, such as an item of a list of links, keeps
  the keys of the type it is passed as: `{ label, href }`.
- Do not repeat a type that can be derived from a value, a table or a function. A union that several
  types use has a name, `LinkComponent`, in the shared `types/`. So has a union of values in a
  signature: `StepDirection`, not `1 | -1`.
- Type-only imports use `import type`. A class that Nest reads at run time is imported as a value:
  an injected class, and an input class that types a decorated parameter.

## Files and names

- Files and folders are kebab-case. The role is a suffix: `products.service.ts`, `price.utils.ts`,
  `button.module.css`. Components and hooks have none: `button.tsx`, `use-cart.ts`.
- One file, one responsibility. Types live in `*.types.ts`, constants in `*.constants.ts`, helpers
  in `*.utils.ts`, not next to a component, a hook or a class; a handler is inside the component. A
  type that only one function uses goes there too; the linter checks it, and allows the union of an
  enum next to it in `*.enums.ts`.
- A file of constants goes: texts, then numbers, limits and patterns, then objects and collections,
  with a blank line between constants. A value built from another one follows it. A file of types
  goes: short derived types, then interfaces.
- A file has at most 300 lines in `apps/api/src` and 400 in a test; the linter checks it.
- Classes, components and types are PascalCase, functions and variables camelCase, constants
  UPPER_SNAKE_CASE.
- In a shared folder files are grouped by role first: `constants/`, `types/`, `utils/`, never loose
  in `src`. A topic with more than one file, its test counted, gets its own folder there and an
  `index.ts`: `constants/field-limits/`; a single file lies in the folder of the role. A shared
  folder of one topic, such as `shared/apollo`, has the same folders of roles inside. Constants stay
  in `constants/`, also those that only one function uses. In React this holds for every fixed list
  and map: labels, links, keys of a skeleton. A component declares none inside. When a part of an
  item depends on props, such as the content of a tab, its fixed part is still a constant. Written
  in place are a single text of the interface and a single value that one component needs.
- The folders `utils/` and `hooks/` have an `index.ts` over all their topics: `../../utils`, not
  `../../utils/pick-photo-url`. A file inside is named only where the index would close a circle of
  imports, which the linter refuses, or bring code of the server to the browser.
- A test repeats the name of the file it covers, `price.utils.spec.ts`, and sits next to it. In
  `apps/api` it lies outside `src`, in `tests/unit` or `tests/integration`, in the folders of its
  module without `modules`: `tests/unit/common/config/config.utils.spec.ts`.
- A file or a folder appears when there is something to put in it.

## Imports and exports

- Named exports only, except where a tool requires a default one: a Next page, a config file.
- What an `index.ts` passes on is named, never `export *`; the linter checks it.
- A package is imported by its name and only through its declared entries.
- An `index.ts` exports only what is used from outside its folder, the public entry of `packages/ui`
  every component. Code outside the folder imports from that index, not from a file inside it.
- An import names no extension and no `index`: `./products`. SWC completes the path when it builds
  the API and `packages/shared`.
- In `apps/api` another folder of `common`, `modules` or `shared` is reached through the alias:
  `@/common/config`. In `packages/ui` it is `@ui/`: `@ui/components/icon`. Both apps compile that
  package as source, so their `tsconfig.json` names the same alias, and `@/` there is the folder of
  the app. Inside its own folder a file is reached by a relative path; a module and the folders in
  it count as one.
- A test of `apps/api` reaches the code through `@/` and the same indexes, and what lies in
  `tests/support` through `@tests/`. Helpers reach each other by a relative path inside their
  folder.
- A file is reached past an index where the index can not be used: `*.tables.ts` and the constants
  that tables import, which `drizzle-kit` can not load through one; an import that the index would
  turn into a cycle; a file in a folder without an index; server code next to code for the browser,
  as `read-or-nothing` in `shared/apollo/utils`.
- Order: Node, external packages, `@swoosh/*`, aliases, parent folders, the same folder, styles. A
  farther parent folder stands above a nearer one: `../../types`, then `../product-card`. Among the
  external packages the one of the framework comes first (`@nestjs/*`, `react`, `next`), the rest go
  alphabetically. An `import type` line is ordered by its path like any other.
- The parent and sibling files, and the aliases of `packages/ui`, go by role: `module`, `resolver`,
  `controller`, `middleware`, `service`, `repository`, `storage`, `schema`, `tables`, `input`,
  `models`, `decorator`, `guard`, `filter`, `exception`, `validation`, `utils`, `config`, `enums`,
  `constants`, `types`, then the rest. Folders named by a role, such as `../../utils` and
  `../../types`, go after the other folders of the same distance, in the same order.
- The imports are one block: no blank line between the groups, one after the last import.
  `pnpm format` sorts them; the order is in `oxfmt.config.ts`.
