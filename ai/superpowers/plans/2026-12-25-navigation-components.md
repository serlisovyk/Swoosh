# Tabs, Accordion, Pagination and Breadcrumbs Plan

**Goal:** `@swoosh/ui` has the four components a person moves around the shop with, and the 404 page
of the storefront has breadcrumbs. Linear: MY-879.

## Components

| Component     | Props                                                                    | Client |
| ------------- | ------------------------------------------------------------------------ | ------ |
| `Breadcrumbs` | `links: { label, href }[]`, `current`, `as?`, `className?`               | no     |
| `Pagination`  | `currentPage`, `totalPages`, `getHref(page)`, `as?`, `className?`        | no     |
| `Accordion`   | `items: { id, title, content }[]`, `variant?`, `className?`              | no     |
| `Tabs`        | `tabs: { id, label, content }[]`, `aria-label`, `variant?`, `className?` | yes    |

- `Breadcrumbs`: the current page is not a link, so it is a prop of its own and not the last item.
  No state: a server component.
- `Pagination`: real links, no state: a server component. `getHref` is a function, so a server
  component can pass it only while `Pagination` stays on the server too. A client component, such as
  a list of reviews, passes it from client to client. One page or none shows nothing.
- `Accordion`: `<details>` and `<summary>` open, close, take the keyboard and tell their state
  without JavaScript, and several stay open at once. The chevron turns by CSS.
- `Tabs`: the only one with state and key handlers, so `'use client'`. Its props are plain data and
  ready markup, so a server component renders it. The server puts every panel into the HTML, the
  unchosen ones `hidden`: search engines read them all; without JavaScript only the first shows. An
  arrow opens the next tab at once, around the ends; Home and End go to the first and the last. The
  chosen tab is scrolled into view.
- `as` is the link of a router, as in `ButtonLink`.

## Page numbers

At most seven places, as in the design (`1 2 3 4 5 … 231`): the first and the last page always, a
run of five at either end, else the current page with a neighbour on each side between two gaps. A
page beyond the last counts as the last for the numbers, has no current one, and `Back` leads to the
last page. Below 768 only three numbers around the current page stay, as in the design of 360, and
`Back` and `Next` are arrows that keep their names.

## Read from the design

- Tabs `line` (product): 15 px medium capitals, padding 26 above and below, gap 51, chosen black
  with a line of 1 px under it, others grey.
- Tabs `framed` (contacts): 18 px medium, padding 25 and 35 (20 on a phone), a grey line under the
  row, the chosen one white with that line on three sides.
- Pages: squares of 56 px with a grey border, 14 px, gap 10, current white on black; `Back` and
  `Next` with arrows, gap 10, padding 13 and 19.
- Breadcrumbs: 14 px, ancestors grey, current darker, a light arrow between, gap 15.
- Accordion `plain` (phone menu): 15 px medium title, chevron at the right edge, padding 8.
- Accordion `centered` (footer on a phone): 14 px bold grey capitals centred with the chevron beside
  them, a line between sections. It takes the color of the text around, for the dark footer.
- Not in the design: hover, focus, `Back` on the first page. Hover darkens, focus is the ring of the
  package, a way that leads nowhere is faded and is not a link.
- Greys of the design (`#868686`, `#808080`) become `--color-grey`, which passes the contrast.

## Files

- `src/components/{breadcrumbs,pagination,accordion,tabs}/`: markup, styles, tests, stories.
- `src/types/`: props. `src/utils/pagination/`: the page numbers. `src/utils/tabs/`: the tab a key
  leads to. `src/hooks/use-tabs.ts`: the chosen tab.
- `src/tests/utils/scroll/`: `scrollIntoView` for jsdom, which has none.
- `apps/web/.../not-found-screen`: breadcrumbs above the heading.
- `ai/map.md` needs no change.

## Order

One commit each, tests first: `Breadcrumbs`, `Pagination`, `Accordion`, `Tabs`, the 404 page.

**Check:** the checks of `AGENTS.md`; every story and the 404 page at 1280, 768, 390 and 360 px by
mouse, touch and keyboard: a row of tabs wider than the screen, a long name in the breadcrumbs, the
numbers at both ends.
