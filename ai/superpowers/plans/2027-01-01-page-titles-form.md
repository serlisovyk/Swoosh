# The section "Page titles": plan

MY-1024, after the [design](../specs/2027-01-01-page-titles-form-design.md). The form follows "Shop
details"; its page, with the back link and the unsaved guard, follows the blog.

## Order of work

Each step starts with its test and is one commit.

1. `@swoosh/forms`: a text field and a text area take `aria-describedby`.
2. Panel: `features/page-titles` with the list, `pages/page-titles-page`, the route, the menu, its
   icon in `@swoosh/ui` and the link of the journal.
3. Panel: the form, `pages/page-title-page`: the fields, the lines under them, the preview, "Use the
   default", saving.
4. `apps/web/e2e/panel-page-titles.e2e.spec.ts`.
5. Docs that became wrong.

## Choices

- The addresses and the names of the eight pages are a constant of the feature: the panel has no
  list of the pages of the site and `@swoosh/shared` keeps only their texts. The word in the address
  of the form is the address without its slash, `home` for `/`.
- The lines under a field are content of the form, not the `hint` of an input: they follow what is
  typed, and a text area has no hint. The field names them in `aria-describedby`, without
  `aria-live`, so a reader says them when the field is entered and not after each letter.
- "Use the default" empties the controls and sends their `input` event, as the buttons of the text
  of an article do; the form then knows the change, so saving and leaving work as after typing.
- The shop's name in the preview and in the count is one util of the feature.
- The rules of the fields are checked in the form as the API checks them, on the trimmed text.

## Check

`pnpm verify`, the integration and browser tests, and by hand in Chromium at 1280 and 375px.
