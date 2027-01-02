# Plan: remove the demo data (MY-1093)

Status: approved by the author, 2027-01-02.

There is no spec: a visitor and an API client see no change. The shop on the server keeps its
products, they live in its database and in R2.

## Choices

- **A clone gets an empty shop**, by the decision of the author. Quick Start creates the first
  administrator, who adds the products in the panel; the filled shop is the one online.
- **The code that the browser tests need moves to `scripts/test-data`** under names of its own. It
  is then cut down to what the test shop uses, because that shop always starts from an empty
  database and has one photo for each product.
- **The guard stays.** The command of the tests drops a database, so it still refuses a remote one.
- **No new file for the credit of the photos.** `apps/web/README.md` already names the same authors
  and license under Pictures. It gets a sentence about the photos of the products, and the root
  `README.md` links there.
- **The integration test of the seed goes.** The browser tests run the same code in CI on every
  push, and a broken seed stops them at the start.

## Commits

Each one compiles and passes its tests.

1. **Remove the command and its data.** In `apps/api`: `demo:create` of `package.json`;
   `create-demo-data.ts`, `demo-admin.utils.ts`, `download-photos.utils.ts` and the folder `data/`
   of `scripts/demo-data`; the constants of the download; `demo-data.spec.ts`,
   `demo-data.integration.spec.ts`, `demo-admin.integration.spec.ts`. The documents that describe
   the command go in the same commit, so that no link is broken between commits:
   - `README.md`: step 4 of Quick Start runs `admin:create`; the links to the demo data and to
     `ATTRIBUTION.md`;
   - `apps/api/README.md`: the section Demo Data;
   - `deploy/README.md`: the section Demo products;
   - `apps/web/README.md`: the credit, and the sentence about the demo data in Quick Start.
2. **Move the rest to `scripts/test-data`**, only names and imports:
   - `demo-data.{module,types,constants,utils}.ts` → `test-data.*`, `DemoData` → `TestShop`,
     `DemoDataModule` → `TestDataModule`, `seedDemoData` → `seedTestData`;
   - `demo-guard.*` → `local-target.*`, with its test;
   - the seeds, the local queue and the muted services keep their names;
   - `DEMO_PASSWORD` → `TEST_PASSWORD`, also in `apps/web/e2e/playwright.config.ts`;
   - `ai/map.md`, `ai/rules/api-data.md`, `ai/rules/api-jobs.md`.
3. **Cut what the test shop does not use:**
   - looking for what an earlier run has created: accounts, orders, taken slugs;
   - published reviews, orders of the customer, open orders;
   - pictures inside an article, several colors and views, sold out and withdrawn products;
   - the check of the values by the input classes: they are written here and typed;
   - the formulas of sizes and stock: the numbers they give are written in `test-shop.data.ts`.

4. **Let the system pick a port in the test of the system service.** Windows had reserved the fixed
   one, so `pnpm verify` could not pass on this computer. It has nothing to do with the demo data.

The third commit also takes back what only the removed code imported from the modules: `OrderInput`
and `ReviewModerationService`.

## What must not change

The records of the test shop. Before the third commit and after it the seed fills `swoosh_e2e`, and
these are compared without ids and dates: accounts with their roles, categories, products with
prices, sizes and stock, photos, articles, reviews, orders, the promo code. Only the version numbers
of products and articles become smaller: they are created in fewer steps.

## Check

- The commands of `AGENTS.md`, with `pnpm test:integration` and `pnpm test:e2e`, Lighthouse
  included.
- Quick Start by hand on an empty local database of its own: the storefront opens without products,
  the created administrator signs in to the panel.
- `git grep` finds no `demo:create`, `DEMO_` or `demo-data` outside `ai/superpowers`, and every link
  that was changed opens.
- After the merge and the push: the live shop still shows 39 products.
