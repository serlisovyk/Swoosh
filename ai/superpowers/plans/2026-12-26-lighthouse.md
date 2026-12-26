# Lighthouse in CI (MY-900)

The decisions of the author are in the task. No spec: nothing a person or an API client gets
changes.

## Choices

- **Servers:** a third project of Playwright, `lighthouse`, holds one test that runs `lhci autorun`.
  Playwright has built and started the API and the storefront already, so there is one build and one
  set of settings. Rejected: `startServerCommand` of lhci, which starts one command and would need a
  copy of the settings; a second run of Playwright in CI, which builds twice; servers kept alive by
  a script of our own.
- **Command:** `pnpm test:e2e` runs it after the path of the shop; `--project=lighthouse` runs it
  alone. No new script.
- **Chrome:** the Chromium of Playwright through `CHROME_PATH`, without a sandbox, as Playwright
  starts it. The profile is a temporary one.
- **Device:** a phone, the default of Lighthouse: most shoppers, and the slower processor and
  network show a slowdown.
- **Settings:** `apps/web/e2e/lighthouserc.json`. Three runs of each page.
- **Report:** `apps/web/test-results/lighthouse`, which Playwright empties before each run; CI
  uploads it also after a green run. No error reporting of Lighthouse, no upload of lhci anywhere.
- **Thresholds:** 0.9 for each, the choice of the author, and 1 before the launch (MY-922).
  Accessibility and SEO fail on the worst run, speed warns on the median one. Best practices have no
  threshold. SEO scored 0.82, so the storefront gets a description, which makes it 0.91.

## Order

1. `@lhci/cli`, the config, the test, the project in `playwright.config.ts`. Measure, then set the
   thresholds.
2. A picture without `alt` on the home page fails the command; a blocked main thread only warns.
   Both are undone.
3. CI: the report as an artifact of the run.
4. Docs: both READMEs, the map, testing rules, `AGENTS.md`.

## Check

Checks of `AGENTS.md`; `pnpm test:e2e` at least three times in a row with the table of scores; the
number of requests of the browser to the API.
