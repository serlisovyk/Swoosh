# Browser tests (MY-899)

The decisions of the author are in the task. No spec: nothing a person or an API client gets
changes.

## Choices

- **Where:** `apps/web/e2e` with its own `tsconfig.json`, as in Atrium. `pnpm test:e2e` in the root
  runs the script of `@swoosh/web`; it is not part of `verify`, which needs no database.
- **Seeding code:** the pictures come with the data, `readPicture`, instead of a folder, and the
  seeds take alternative texts from their own categories. Then they know neither the big catalog nor
  the download, which MY-944 deletes.
- **Test data:** `apps/api/src/scripts/test-data`, a folder that MY-944 does not delete: a few
  products, one article, an administrator, a customer and pictures drawn by sharp.
- **Empty database each run:** the command drops and creates `swoosh_e2e` on `postgres-test`,
  applies the migrations and seeds. A stopped run cannot break the next one. It refuses any other
  database name, and what `demo:create` refuses.
- **Servers:** Playwright builds and starts the API (4110), then the storefront (3110). The
  storefront is built with `--force`: a page of its build holds data of the database, which is new
  each run.
- **One path, two sizes:** projects `desktop` and `phone`, Chromium, one worker, no retries.
- **The size choice** is proven by its result: the chosen pair goes into the cart.
- **axe:** every violation fails, at the home page, the found products and a product page.

## Order

1. The seeding code takes the pictures from its data; its database test follows.
2. The test data: unit tests of the refusal, then the command.
3. Playwright, the path, axe. The size button is broken once to see the test fail.
4. The job `browser-tests` of the CI: cache of the browser, report and traces after a failure.
5. Docs: both READMEs, the map, testing rules, `AGENTS.md`.

## Check

Checks of `AGENTS.md` with `pnpm test:integration`; `pnpm test:e2e` five times in a row; the number
of requests of the browser to the API in one run.
