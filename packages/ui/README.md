# @swoosh/ui

Design tokens and components of Swoosh Store, used by the storefront and the admin panel.

```tsx
import { Button, ButtonLink } from '@swoosh/ui'
import '@swoosh/ui/tokens.css'
```

`ButtonLink`, `IconButtonLink`, `Breadcrumbs` and `Pagination` render a plain `<a>`. The link of a
router is passed in: `<ButtonLink as={Link} href="/">`. `Pagination` takes the address of a page as
`getHref`; on one page it shows nothing.

The number of the counter of `IconButton` is hidden from screen readers, so the label of the button
holds it: `Cart, 7 items`.

`Button` with `isLoading` shows a `Spinner` in place of its icon, or of its text when it has none,
and keeps its size, its name and the focus. Clicks do nothing meanwhile. `Skeleton` is a grey
placeholder; its `className` gives it a size.

`Dialog` and `Drawer` are opened by their `isOpen`. `onClose` is called when a person closes one: by
the cross, by Esc or, in a browser with `closedby`, by the backdrop. It is also called when Next
hides the page with an open one. Their content stays in the page while they are closed. jsdom has no
`showModal`: the tests of the package add it with `installDialogStubs`.

`Tabs` opens its first tab and keeps the content of every tab in the page. `Accordion` is made of
`<details>`, so it works without JavaScript and several of its sections can be open. jsdom has no
`scrollIntoView`: the tests of the package add it with `installScrollStubs`.

`Input`, `Textarea`, `PasswordInput` and `PhoneInput` show their `label`, a mark when they are
`required` and their `error` under them. `variant="line"` puts the label inside the field, from
where it rises; it is not made for date types. `variant="dark"` of `Input` is a bordered field for a
dark background, its label only for a screen reader. `className` goes to the root of the field,
every other prop to the real input. A form that shows its own errors sets `noValidate`, or the
browser speaks first. `PhoneInput` removes spaces, `+`, brackets and hyphens as they are typed; a
value set through `ref` or `value` is left as it is.

`Select` is a button with our own list under it, for one value or, with `isMultiple`, several. An
option has a `value`, a `label` and, before the label, an `addon`. `variant="plain"` drops the box,
`isLabelInline` puts the label on the left. `onValueChange` gets the value, or the list of values in
the order of the options; with `value`, only the parent changes the choice. With `name` the choice
goes into a form, and nothing chosen sends nothing. `required` sets `aria-required` and the mark,
the form checks the choice itself, and a form reset keeps it. The list is a popover: a browser
without CSS anchor positioning shows it in the middle of the screen. jsdom has no popovers: the
tests of the package add them with `installPopoverStubs`.

`Checkbox`, `RadioGroup`, `QuantityInput` and `RatingInput` put a native field into a form under
their look; `Rating` only shows a number of stars. The `content` of a `RadioGroup` option is shown
while the option is chosen; its fields stay in the form all the time.

`required` of `Checkbox` is the native one. On `RadioGroup` and `RatingInput` it sets
`aria-required` and the mark, and the form checks the choice itself. A form with a native `required`
field in the `content` of an option sets `noValidate`: a hidden field would block it without a
message.

`RangeSlider` picks two whole numbers between `min` and `max`, by two handles or two fields; both
limits lie on the `step`, and `formatValue` writes a number out. `onValueChange` follows a moving
handle; `onValueCommit` is called once the range is chosen: on release, a key, or leaving a field,
so a request belongs there. `value` is the chosen range: the handles keep the moves made since and
drop them when it changes. An address can be that value with no state beside it.

With `value`, `QuantityInput` shows that number only, so a parent that answers later than the next
press sets it at once itself and saves afterwards.

`Slider` makes every child a slide of a list that scrolls and snaps without JavaScript; the arrows
and the dashes appear after it, when not all slides fit. The CSS of the caller sets
`--slider-slide-width` (`100%`) and `--slider-gap` (`0px`) on its `className`. `heading` gets the
arrows to its right. `hasDashes` shows the position and `hasArrows={false}` hides the arrows. A
mouse can not drag it, and a wheel turns it only sideways or with `Shift`.

`Table` takes `columns` and `rows`, each with an `id`, and sorts nothing itself: `sort` marks a
header, `onSortChange` asks for another one. While `isLoading` it shows a skeleton, or dims the rows
it has; otherwise `notice` takes the place of the rows and is read out. Below 768px a row is a card
without the header, so the page offers its own choice of sorting. A column whose text may be one
long word, such as an email, sets `hasLongWords`, or it widens the page.

One `<Toaster />` stands in the layout of an app; `toast.success(text)` and `toast.error(text)` show
a message in it, from event handlers and effects. It moves into an open `<dialog>` by itself:
everything outside a modal dialog is inert. A test that renders it calls `installPopoverStubs` too.

`MarkdownText` draws Markdown: its headings begin at level 2, HTML stays text, and a link without an
address is plain text. The caller draws a link with `renderLink` and gives the picture of an address
with `renderPicture`, or nothing, and then there is no empty frame.

The page `Icon` of Storybook shows every icon with its name.

The package has no build: Next and Vite compile its source together with the app.

## Font

The components use IBM Plex Sans. Its files lie in `src/fonts`: Latin, weights 400, 500 and 700,
taken from Fontsource 5.3.1. Both apps load it with `@swoosh/ui/fonts.css`.

## Commands

Run them here.

- `pnpm dev` starts Storybook on <http://localhost:6006>. A taken port is an error.
- `pnpm build-storybook` writes Storybook to `dist`; `pnpm build` in the root does it too.
- `pnpm typecheck` and `pnpm test` check the package.

Storybook writes `.storybook/storybook.lock` itself; it is committed and not edited.
