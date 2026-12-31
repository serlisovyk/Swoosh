# The text of an article is drawn by one component of `@swoosh/ui`

Date: 2026-12-31 · Status: accepted

## Context

The author of an article must see it in the admin panel as the site will show it. Two pieces of code
that draw Markdown would drift apart.

## Decision

`MarkdownText` of `@swoosh/ui` holds the parser, the styles, the heading levels and the frame of a
picture, so the package depends on `react-markdown`. What a link is and which photo an address names
is given by the app, as `renderLink` and `renderPicture`. It has no state and no `'use client'`: the
storefront draws it on the server, and the parser stays out of the files of the browser.

Rejected:

- A new package: its own settings, tests and README, for one component.
- The page of the site inside the panel, in a frame: the site would need an address that shows
  unsaved text, and it forbids to be framed.

## Consequences

The preview of the editor uses the same component and gives it a link and a picture of its own.
