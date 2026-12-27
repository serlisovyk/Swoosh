# Speed and accessibility of the storefront (MY-922)

The task and the decisions of the author are in the tracker. No spec: the fixes restore what the
pages were meant to do.

## Measured first

Lighthouse as a phone, three runs of each main page; the purchase walked with the keyboard and read
through the accessibility tree; axe; 200% zoom; reduced motion.

## Fixes, each with its test

1. Footer: the phone and the email get targets of 24 px. Test: Lighthouse.
2. Cookie notice: the link says where it leads and is underlined again. Tests: its spec and
   `e2e/accessibility.e2e.spec.ts`.
3. Product cards on a phone ask for the small copy of a photo. Test: the same e2e file.
4. The first photos of a catalog and of a product and the map of a shop are asked for first. Tests:
   their specs.
5. The footer no longer jumps while a page reads its data: `page-shell` fills the screen while
   something in it is busy. Test: e2e.
6. A page opened by a link takes the focus, when the link went away with the old page. Test: e2e.
7. The "Thank you" card of a sent form takes the focus. Test: its spec.
8. Lighthouse: accessibility and search have to be 100. The audit `color-contrast` is left out: the
   orange button keeps the contrast of the design, and axe checks the contrast with that exception.

`experimental.inlineCss` of Next is kept only if the measurement shows a gain beyond the noise.

## Not here

Large findings are named in the report. Nothing changes in `packages/ui` or in the look of a page.

## Check

The checks of `AGENTS.md`, the same measurement again, the same walk.
