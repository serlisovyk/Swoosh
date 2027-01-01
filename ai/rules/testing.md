# Testing

Jest runs the tests of every package; SWC compiles them, so types are checked only by `typecheck`.
The apps, `forms` and `ui` start Jest with `--experimental-vm-modules`: Nest, `@swoosh/shared` and
`react-markdown` are ES modules, which Jest cannot load without that flag.

`pnpm test` runs the packages at once, so each `jest.config.ts` sets `maxWorkers`, a share of the
cores. `apps/web` has the bigger one: its tests are the longest, and on the four cores of CI it
keeps three workers. A test that runs out of time under load is not given more of it.

`pnpm test:coverage`, which CI and `pnpm verify` run, counts the coverage and fails below the
threshold in the `jest.config.ts` of a package. It takes the packages one by one: counting makes the
tests slower, and together on four cores they run out of time.

- A threshold is raised when the coverage has grown. It is lowered only with a reason in the plan.
- The API shows its coverage but has no threshold: the tests with the database cover most of it, and
  CI runs them apart.
- What is not covered: `pnpm test:coverage --coverageReporters=text`.

## Test first

- Write the test, see it fail for the expected reason, write the smallest code that passes, then
  clean up. A test that was never seen failing proves nothing.
- A bug starts with a test that reproduces it.
- A test for code that already exists is proven by breaking that code once.
- A test changes only when the behavior changes on purpose. It is never skipped or deleted to get a
  green run.

## What to test

- Pure functions: normal, empty and edge values.
- The API through its public entry, in process: the result and each error, including input that is
  refused and access that is denied.
- Components by what a person sees and does: each state that looks different.
- Every component of `@swoosh/ui`: no accessibility violations, with `findViolations`. It cannot see
  the contrast: that is read in the accessibility panel of Storybook.
- Every app: that it starts and answers or renders.

Not tested: plain constant values (a regular expression is tested), styles, the internals of a
library.

## In a browser

Playwright, in `apps/web/e2e`, checks that the storefront, the admin panel, the API and the database
work together, on the built apps. The tests of the panel lie there too: `panel-<topic>.e2e.spec.ts`.

- Only the main paths, not every screen, state or error of a field: those belong to the tests above.
- A path runs on a desktop and on a phone. axe checks its main pages, and any violation fails. The
  orange buttons, the outlined badges and the counter of an icon button are left out: the design
  keeps their contrast.
- What only a browser shows, such as where the focus goes or which copy of a photo is loaded, has a
  small test of its own.
- A step asserts what it changes for a person, not only that the click passed.
- No retries and no waiting for a time.
- The data is what `apps/api/src/scripts/test-data` creates, anew for each run.
- The API keeps its limits. The server of the storefront is not counted. A test that goes over the
  limit of an operation when repeated comes from an address of its own: the test API counts one
  proxy, and the test sends `x-forwarded-for`.
- What is outside the shop and needs a key, as Stripe does, is a small server in `e2e/support` that
  the API is told to ask instead.
- A file is `<name>.e2e.spec.ts`; Jest does not read it.

## Lighthouse

The project `lighthouse` of the same Playwright runs `@lhci/cli` on the servers of the browser
tests. The pages are in `apps/web/e2e/pages.lighthouse.spec.ts`, the thresholds in
`apps/web/e2e/lighthouserc.json`.

- Accessibility and search below 100 fail the run. The threshold is not lowered to get a green run.
- The audit `color-contrast` is left out: the orange button keeps the contrast of the design, and an
  audit cannot make an exception for one element. axe checks the contrast with that exception, on
  the home page, the found products and the product page among others.
- Speed only warns: the machines of CI are shared.
- Lighthouse names itself in its user agent, as a robot does. Next then puts the title and the
  description into `<head>` at once; a browser gets them later, in `<body>`, where Lighthouse does
  not look.

## How

- `describe` names the unit, `test` says the behavior: `rejects a phone without digits`.
- Import `describe`, `test` and `expect` from `@jest/globals`; there are no globals.
- Find elements as a person does: by role and name, then by label, then by text. A test id is the
  last choice.
- Replace only what is outside the unit: the network, the clock. Keep a stub small.
- Wait for a state, never for a time.
- A hook with one call takes one line, with `void` when the call returns something:
  `beforeEach(() => void jest.useFakeTimers())`. A function without arguments is passed as it is,
  one hook for each: `beforeAll(installPopoverStubs)`. A blank line follows `render(...)`.
- The part before the action is not one block either. A blank line stands between the stubs and what
  the person does, before a `const` that is found on the page, and around a statement of several
  lines. Calls of one line and one kind, such as the filling of a form, stay together:

  ```ts
  renderMyReview(LOGGED_IN, api)

  fireEvent.click(await screen.findByRole('button', { name: 'Leave a review' }))

  const dialog = screen.getByRole('dialog', { name: 'Leave a review' })

  chooseStars(dialog, 5)
  write(dialog, 'Fits well.')
  ```

- Above `describe` a blank line stands before and after each `jest.unstable_mockModule` and each
  `await import`.
- A test creates its own data and does not depend on `.env` or on another test.
- Test data is in English and names nobody real: Jane Doe, `jane@example.com`. Letters outside ASCII
  appear only where they are what is tested.

- What several specs of `apps/web` share lies in `src/tests/`, as in `packages/ui`: `constants/`,
  `types/` and `utils/`. A type that only tests use lies there too, not in `src/types`.

## Tests with the database

For `apps/api`: what depends on PostgreSQL, such as a repository, a transaction or a constraint, is
tested on a real one, never on a stub.

- The file is `<name>.integration.spec.ts`, in `tests/integration`. `pnpm test:integration` runs it,
  with 30 seconds for a test: a spec sets no limit of its own.
- The files run one after another on one database. A file calls `resetDatabase` before its tests: it
  empties the database and applies the migrations.
- A file does not give back all of its memory, so Jest starts the process anew when it holds over 1
  GB (`--workerIdleMemoryLimit`). `--runInBand` would switch that off.
- `createTestApp` starts the whole app and `sendQuery` sends a GraphQL request to it. Close the app
  in `afterAll`.
- No test calls an address on the internet. A registration checks the captcha, so `acceptCaptcha`
  comes before it, and again after `jest.restoreAllMocks`, which takes the stand-in away.
- `jest.setup.ts` of the API makes `fetch` refuse every address but `127.0.0.1` and `localhost`, and
  names the address that lacks a stand-in.
- What several tests share lies in `tests/support/`: helpers in `utils/`, the GraphQL API that
  stands in for the app in `probe/`.
- A long file is divided by topic, and each part is named by its topic: `payments-pay`,
  `payments-refund`. What two parts prepare the same way becomes a helper; the set-up of the data
  stays in the file, where the reader of a test sees it.
- `jest.setup.ts` of the API loads `@nestjs/common` and `@nestjs/core` first: without that Jest
  cannot load a CommonJS package that requires them, such as `@nestjs/throttler`.
