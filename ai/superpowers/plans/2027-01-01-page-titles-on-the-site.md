# The titles of the pages on the site: plan

MY-1023, after the [design](../specs/2027-01-01-page-titles-on-the-site-design.md). The reading
follows `features/contacts/api`, with one difference the design asks for: its failure is caught
inside the cached function.

## Order of work

Each step starts with its test and is one commit.

1. Storefront: `shared/page-titles` with the request `pageTitles` and `getPageTexts(page)`: the text
   of the panel or, for an empty one and without an answer, that of `SITE_PAGE_TEXTS`.
   `shared/apollo/server` gives `query` as well.
2. The six plain pages take their texts from it in `generateMetadata`.
3. The plain first page of the catalog and of the blog; the description of the blog also for its
   topics and next pages.
4. Data of the browser tests: an own title of the page of delivery. A browser test reads it in the
   HTML of that page.
5. Docs: the decision on data of the storefront, the rule about the texts of a page.

## Choices

- The failed reading goes to `console.error`: caught inside the cache, nothing else would write it.
- The test data writes the title straight into the table: no journal entry and no new wiring of the
  script.

## Tests

- `shared/page-titles`: the merge, the silent API, the lifetime, the log.
- `src/app/page-metadata.spec.ts`: each of the eight pages.
- The specs of the catalog and blog metadata: the pages that keep their own title.
- `apps/web/e2e/page-titles.e2e.spec.ts`.

## Check

By hand: a build with the API off and with it on, the list of routes of Next before and after, the
place of the title in the HTML, how soon a change shows.
