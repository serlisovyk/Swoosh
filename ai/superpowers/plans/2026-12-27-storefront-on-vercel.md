# Storefront on Vercel Plan

**Goal:** the storefront opens at `https://swoosh.serlisovyk.dev`, a push of `main` that changes it
updates it, and every page says that the shop is a demo. Linear: MY-950.

The server of the API (MY-949) is a separate task and is not here yet. The author publishes the
storefront before it: without the API the home page and the texts open, and the catalog, the blog
and the cart show their message. The address of the API is written into the build from the start, so
nothing is built again when the server appears.

## Files

- `apps/web/vercel.json`, new: what would otherwise be clicked in the settings of Vercel.
  - The functions run in Frankfurt, near the planned server. The default is Washington.
  - Only `main` is deployed.
- `footer/footer-credits`, new: the author, the year, a link to the repository and the words that
  this is a demo, under the last line of the footer. The author's other projects, YourBank and 2048,
  end the same way.
- `public/social/github.svg`, new, next to the icons of the social networks.
- Docs: `apps/web/README.md` (where it is hosted, its variables), the root `README.md` (the link),
  the stack in `AGENTS.md`, `ai/map.md`, the status of the decision about the addresses. The spec of
  the header and footer gets the credits.

## Choices

- **No builds of branches.** At an address of `vercel.app` the API refuses the browser and the
  cookie of a sign-in does not arrive, so such a build shows less than the local one.
- **At the bottom, not above the header:** the author's choice. The first screen stays as in the
  design.
- **The year is written in place,** as in the line of the copyright above it.
- **No own build command.** Vercel runs `turbo run build` in `apps/web`. The same command passed
  locally without an API.

## Order

1. The credits, test first.
2. `vercel.json`.
3. Docs.
4. Review, checks, approval, merge and push.

The project in Vercel and the record in Cloudflare are made by the author:

- root directory `apps/web`, Node 24.x: the default is 26, which the install refuses;
- the four variables of `.env.example` and `ENABLE_EXPERIMENTAL_COREPACK=1`, without which Vercel
  picks the version of pnpm by the lockfile;
- a `CNAME` for `swoosh` with the value that Vercel shows, "DNS only".

## Check

- A test of `Footer`: the author, the link and the words are there. By hand at 360, 390, 768 and
  desktop width: no horizontal scroll, the link works from the keyboard. `pnpm verify`,
  `pnpm test:e2e`.
- After the publication: the address opens over HTTPS, a push of `main` makes a build, a pushed
  branch makes none. The last one matters: the documentation of Vercel does not show a pattern for
  all branches but one.
- Only after MY-949: data of the API, photos from R2, sign-in and sign-out. The task stays open
  until then.
