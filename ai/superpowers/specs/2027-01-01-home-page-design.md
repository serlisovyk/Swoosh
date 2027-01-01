# The home page of the panel (MY-1026)

Date: 2027-01-01 · Status: approved

Ends stage 23, the last one of the [admin panel](2026-12-27-admin-panel-design.md). The numbers and
their rules are in [MY-1025](2027-01-01-statistics-design.md). **[author]** marks a decision of the
author, **[proposed]** a choice of this document.

## Intent

The owner opens the panel in the morning and sees in a minute what waits and how the shop is doing.

## Not doing

Moving or hiding the parts of the page. Visits. Periods of any two dates. A file with the numbers.
Changes to the API.

## The library: Recharts

Sizes are gzip without React, only the parts for a bar chart, measured on bundlejs.com on
2027-01-01. The panel is one file of 338 kB today.

| Way                 | Size   | Keyboard and screen reader                        | Against it                                  |
| ------------------- | ------ | ------------------------------------------------- | ------------------------------------------- |
| **Recharts 3.11**   | 126 kB | On by default: arrows by day, the tooltip is read | The largest; ten dependencies, Redux inside |
| TanStack Charts 1.7 | 30 kB  | Arrows by point, the tooltip is read              | Five months old, 47 versions since July     |
| visx 4, its parts   | 23 kB  | Nothing ready                                     | Draws shapes only, the rest is ours         |
| Chart.js 4.6        | 57 kB  | Nothing ready: a picture on a canvas              | Canvas does not take our CSS variables      |
| Nivo 0.99           | 99 kB  | Not checked                                       | No release since May 2025                   |
| Victory 38          | 86 kB  | Not checked                                       | 27 dependencies                             |
| Own SVG             | 0      | All ours to write and test                        | Axes, ticks, tooltip and keys by hand       |

Out at once: MUI X Charts needs the whole of Material UI, Highcharts has a paid license.

- _Recharts._ Picked. **[proposed]** It is made of React components, draws SVG with the colors of
  `@swoosh/ui`, answers the keyboard without our code, and is the one most developers know: 65
  million downloads a week. The size is paid by staff on one page: the charts are a file of their
  own, loaded after the list of what waits. The storefront does not get it.
- _TanStack Charts._ Four times smaller with the same access. The second choice: take it if the size
  matters more than age.
- _Own SVG._ A bar chart without axes is fifty lines. With a tooltip, keys, round numbers on the
  axis and dates that do not overlap it is a small library to look after.

One weak spot: VoiceOver on a Mac passes the arrows to a chart only with its Quick Nav off. So the
chart is never the only way to a number, see "The table".

"Own components" refuses ready kits because the look comes from Figma. The charts are not in Figma
and not on the storefront. A record in `ai/decisions/` says so, and Recharts is used in one folder
of the panel only. Its peer `react-is` is added with it.

## Where it is

`/` opens the page instead of "Orders", also after signing in. "Home" is the first link of the menu,
above the groups and without a heading. Everyone sees it: an administrator, a manager and a guest.
It needs one more icon in `@swoosh/ui`.

## What is on it

```text
Home

Needs attention
  3  Orders to send            ›
  1  Refunds that failed       ›
  5  Reviews to check          ›

How the shop is doing          [7 days] [30 days] [90 days]

Revenue                        $12,480
                               Previous 30 days: $10,400 (+20%)
  ▂▃▅▂▆▃▅▇▂▃▅▂▆▃▅▇▂▃▅▂▆▃▅▇▂▃▅▂▆▒

Orders   84                    Requests   19
  ▂▃▅▂▆▃▅▇▂▃▅▂▆▒                 ▂▃▅▂▆▃▅▇▂▃▅▂▆▒

The striped bar is today, which is not over yet. Days are in UTC.
▸ Show the numbers as a table
```

On a phone everything stands in one column.

## Needs attention

| Line                 | Where it leads                           | Who sees it          |
| -------------------- | ---------------------------------------- | -------------------- |
| Orders to send       | `/orders?status=processing`              | everyone             |
| Refunds that failed  | `/orders?payment=refund-failed`          | everyone             |
| Reviews to check     | `/reviews`                               | everyone             |
| New custom orders    | `/leads/custom-orders?status=new`        | everyone             |
| New messages         | `/leads/messages?status=new`             | everyone             |
| Products sold out    | `/products?state=on-sale&stock=sold-out` | administrator, guest |
| Products running low | `/products?state=on-sale&stock=low`      | administrator, guest |

- A line with zero is not shown. With nothing left: "Nothing is waiting for you."
- A manager does not see the two lines about products, also when only they are not zero.
- The whole line is a link. A screen reader hears "3 Orders to send".

## The charts

- Three charts, each with its own scale: revenue, orders and requests. Dollars and pieces never
  share an axis.
- Bars, one for a day. **[proposed]** A line would draw a slope between two days, while many days
  have no orders at all.
- One color, `--color-blue`: 4.9 to 1 on white, while the orange has 2.9. Color carries no meaning,
  so print in black and white loses nothing.
- **Today** is striped, and the tooltip and the table say "Today, not over yet".
- Hovering a day, or the arrows after Tab, show its date and number. Movement follows the system
  setting for less motion.
- A chart whose sum is zero gives way to a line: "No orders in these 30 days". This is also what a
  new shop sees.

**The period** is 7, 30 or 90 days, kept in the address: `/?days=90`. Without it, or with any other
word, it is 30. The choice is made of links, as in "Reviews", so "Back" works. While the next period
loads, the old numbers stay.

**The comparison** names the number itself: "Previous 30 days: 70 (+20%)". **[proposed]** After a
zero there is no percent: "Previous 30 days: 0". A fall is "−20%". It has no green or red: more
messages are not good news by themselves. The API already compares a part of today with the same
part of a day.

## The table

"Show the numbers as a table" opens one table for all three charts: day, orders, revenue, requests,
the newest first. It is open to the keyboard and to a screen reader, and it does not need Recharts.

## When something goes wrong

- The list and the charts are two requests. Each has its own loading and its own error with "Try
  again", and one does not hide the other.
- The file with the charts did not load or a chart failed: "The charts could not be shown." The
  sums, the comparison and the table stay.
- Each visit asks for the numbers again.

## Tests

- The list: all lines, zeros, nothing at all, a manager with products only, loading, an error and a
  retry. Each address against the filters of its section.
- The comparison: growth, a fall, the same, from zero, both zero, less than one percent.
- The period: each of three, an unknown word, "Back".
- The charts: a sum of zero, today, an error of the request, a failure of the file. The table has
  the same numbers.
- The menu: "Home" first, and marked only on `/`. Signing in leads to `/`.
- Browser, at 1280 and 360 pixels with axe: the number of a line equals the rows of the section it
  opens; the arrows read a day; 90 days fit without scrolling sideways. In shades of grey, by eye.
- The size of the file with the charts and of the rest of the panel goes to the report.
