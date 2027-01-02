# Plan: options of `@swoosh/ui` that nobody uses (MY-1089)

There is no spec: nothing that the storefront or the admin panel shows changes.

## What goes

| Where           | Option                                                      | What stays                     |
| --------------- | ----------------------------------------------------------- | ------------------------------ |
| `Select`        | `isMultiple`; `addon` of an option                          | one value; a value and a label |
| `Slider`        | `hasArrows`                                                 | the arrows, when it can move   |
| `RangeSlider`   | `onValueChange`, `step`, `defaultValue`                     | `value`, `onValueCommit`       |
| `QuantityInput` | `name`, `defaultValue`, `min`, `error`, `disabled`, a class | the number of its parent       |
| `Checkbox`      | `size`                                                      | the one size in use            |
| `Rating`        | a class                                                     | the number of stars            |
| `Badge`         | `purple`, with `--color-purple`                             | the other looks                |
| `Icon`          | `compass`                                                   | the other icons                |

With them go `toggleValue`, the tests and the stories that only showed these options.

They were found by a script that reads which props the markup of the apps and the packages passes.

## What stays though no app passes it

- `defaultValue` of `Select`, `RadioGroup` and `RatingInput`: how a field of a form works without a
  parent that keeps its value. Their tests and stories rest on it.
- Props that reach a field through `@swoosh/forms`, such as `required` and `disabled`.

## Order of work

1. `docs:` this plan.
2. One `refactor:` commit for each component; the small ones share one.

## Check

- The tests of what stays keep their expectations: only the cases of the removed options go.
- A search for the names finds nothing in `packages/ui`.
- The select, the sliders, the quantity and the consent in the browser.
