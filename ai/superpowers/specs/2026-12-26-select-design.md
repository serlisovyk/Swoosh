# Select (MY-882)

A button with the chosen value and our own list under it, after the WAI-ARIA APG patterns
"Select-Only Combobox" and "Listbox". For the sorting and the filters of the catalog and for forms
of the admin panel.

## Look

- `box` (default): a bordered button, the label above it. 60px high, as `Input`.
- `plain`: no border, a grey value, as the filters above the products.
- `isLabelInline` puts the label on the left; a box is then 46px high and at least 242px wide, as
  the sorting. The filters are `plain` and inline.

The design draws no open list: white, a thin border, rows of 40px, a check at a chosen row. Its
light greys are replaced by the tokens, and the grey value by `--color-grey` for contrast.

## Behavior

- One value or, with `isMultiple`, several. The button shows the chosen names in the order of the
  list, cut with an ellipsis; with nothing chosen, `placeholder`.
- One value: a press on an option chooses it and closes the list. Several: it switches the option
  and the list stays.
- A press outside and `Esc` close the list. `Esc` in a dialog closes the list only.
- A long list scrolls inside. Without room below, the list opens upwards.
- With `name` each chosen value is a hidden input of the form; nothing chosen sends nothing.
  `required` marks the field, the form checks the choice itself. A form reset keeps the choice.

## Keyboard

The focus stays on the button. Closed:

| Key                   | Opens the list at                 |
| --------------------- | --------------------------------- |
| `Enter`, `Space`, `↓` | the chosen option, else the first |
| `↑`, `Home`           | the first option                  |
| `End`                 | the last option                   |
| a character           | the first option that starts so   |

Open:

| Key                 | Does                                                            |
| ------------------- | --------------------------------------------------------------- |
| `↓` `↑`             | next, previous option; stops at the ends                        |
| `Home` `End`        | first, last option                                              |
| `PageUp` `PageDown` | ten options up, down                                            |
| `Enter`, `Space`    | chooses; several: switches and stays open                       |
| `Tab`, `Alt+↑`      | closes; one value: chooses the current option first             |
| `Esc`               | closes                                                          |
| characters          | to the option that starts so; one repeated character goes round |

Characters typed within half a second are one search; `Space` belongs to a running search.

## Browsers

The list is a `popover="auto"` in the top layer, so a dialog or a drawer does not cut it. It is
placed by CSS anchor positioning with `anchor-scope`: Chrome 131, Firefox 147, Safari 26. An older
browser with the Popover API (Chrome 114, Firefox 125, Safari 17) shows the list in the middle of
the screen; it works the same. A browser without popovers is not supported.

## Out of scope

Search inside the list, groups, disabled options, the filters and the address of the page.
