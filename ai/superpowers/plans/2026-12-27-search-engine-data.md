# Data for search engines (MY-921)

Spec: `../specs/2026-12-27-search-engine-data-design.md`. Only the Metadata API of Next,
`app/sitemap.ts` and `app/robots.ts`; no new library.

## Order

1. `WEB_URL`: `readSiteEnv` in `shared/config/env`, `next.config.ts`, `turbo.json`, CI, the browser
   tests, `.env.example`, the README.
2. `createPageMetadata` in `shared/utils`, the title template and `metadataBase` in the root layout,
   the pages of information and the home page; `HIDDEN_PAGE_METADATA` on every closed page.
3. Metadata of the catalog and the blog: `api/` of each feature, on the reads the page already
   makes.
4. Metadata of a product and an article, the same way.
5. `JsonLd` and `PageBreadcrumbs` in `shared/components`; builders of the objects in `utils/`.
6. `features/sitemap`, `app/sitemap.ts`, `app/robots.ts`.
7. The rule for a new page in `ai/rules/react.md`, the map, the README.

## Checks

Tests first for each builder. `next build` without an API before and after: the list of routes keeps
its static shells. With the API and the site running, `curl` of the head of the pages, the sitemap
and `robots.txt`. The browser tests are run by the lead.
