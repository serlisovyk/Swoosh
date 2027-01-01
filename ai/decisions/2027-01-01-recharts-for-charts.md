# The charts of the admin panel are drawn by Recharts

Date: 2027-01-01 · Status: accepted

## Context

The home page of the panel shows revenue, orders and requests by day. The charts must work from the
keyboard and with a screen reader, and take the colors of `@swoosh/ui`. "Own components" refuses
ready kits because the look comes from Figma; the charts are not in Figma and not on the storefront.

## Decision

- Recharts 3, with its peer `react-is`, is used in one folder of the panel,
  `features/home/components/statistics/metric-list/metric-block/metric-chart`, loaded by `lazy`.
  What waits, the sums and the table of days do not wait for it and stay when it fails.
- Bars, one for a day, one color. Today is striped and named, so color carries no meaning.
- `accessibilityLayer` stays on: arrows move by days and the tooltip is a live region.

Rejected:

- TanStack Charts: a fourth of the size with the same access, but five months old and changing fast.
  It is the fallback if the size comes to matter.
- visx: only draws shapes. Chart.js: a canvas, which nothing reads and CSS variables do not reach.
- Nivo and Victory: old releases or many dependencies, their access not checked. MUI X Charts needs
  Material UI, Highcharts has a paid license.
- Own SVG: bars are easy; tooltip, keys, round numbers and dates that do not overlap are a library
  to look after.

## Consequences

- The chart file is the largest part of the page; only the staff load it, and after the list.
- VoiceOver on a Mac passes the arrows to a chart only with Quick Nav off, so each number is in the
  table as well.
- An upgrade of React takes `react-is` with it, to the same version.
