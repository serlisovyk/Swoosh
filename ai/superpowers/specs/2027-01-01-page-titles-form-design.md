# The section "Page titles" (MY-1024)

Date: 2027-01-01 · Status: proposed

Ends stage 22 of the [admin panel](2026-12-27-admin-panel-design.md). The requests and their rules
are in [MY-1022](2027-01-01-page-titles-design.md), the site reads the titles in MY-1023.
**[author]** marks a decision of the author, **[proposed]** a choice of this document.

## Intent

The owner corrects how a page looks in Google and sees the result before saving it.

## Not doing

Key words, advice on SEO, a score. The picture of a link. Titles of products, articles and
categories. A preview for Telegram or Facebook: it has the same two texts.

## Who gets in

| Who           | Menu     | The pages                                                   |
| ------------- | -------- | ----------------------------------------------------------- |
| Administrator | the link | work                                                        |
| Manager       | no link  | "This section is for administrators only."                  |
| Guest         | the link | everything, with the fields and buttons off, and a line why |

"Page titles" stands in the group "Settings", after "Shop details". It needs one more icon in
`@swoosh/ui`.

## The list, `/page-titles`

Eight rows in the order of the API, without pages and a search.

| Column | What is in it                                                               |
| ------ | --------------------------------------------------------------------------- |
| Page   | "About us", a link to the form, with the address `/about` under it          |
| Title  | The title without the name of the shop: the own one or that of the code     |
| State  | "Changed" when the title or the description is its own, otherwise "Default" |

Under the heading: "Changes show on the site within a few minutes. Google shows them later, after it
visits the page again."

## The form, `/page-titles/about`

The address has the word of the page, as on the site: `home`, `catalog`, `custom-order`. An unknown
word: "Page not found" with a link to the list.

- _A page of its own._ Picked. **[proposed]** The preview needs room beside the fields, and leaving
  with something unsaved has to ask. The guard for that exists for pages.
- _A dialog, as for a shop._ One address less, but the dialogs of the panel close without a
  question, and a description of 300 characters with a preview is tight there.

**The fields:** "Title", one line, and "Description", a few rows. Both may be empty.

- An empty field means the text of the code, and the line under it says which: "Empty means: About
  us".
- Below it the length, as it is typed: "24 characters with the name of the shop. Google shows about
  60." For the description: "About 160." Above that number the line adds: "The end may be cut." It
  is advice and does not stop saving.
- More than 100 or 300 characters, or a line break: an error at the field, by the rules of the API.

**The preview,** to the right, on a phone below. It follows what is typed:

```text
swoosh.serlisovyk.dev › about
About us | Swoosh Store
Who we are: an online shop of original sneakers, with delivery by courier and free pickup…
```

An empty field shows the text of the code here. A text longer than the advice is cut with "…" at the
same length, so the advice can be seen. On the home page the name of the shop stands first. Above
it: "How it may look in Google", because Google sometimes writes its own text.

**"Use the default"** empties both fields, and "Save" keeps it. It is off when both are empty.
**[proposed]**

- _It saves at once._ One click less, but a good text is lost by one wrong click.

**Catalog and Blog** have a line: "Only for the first page of the catalog. Sections, categories and
search make their titles from their names." For the blog: "The topics and the next pages keep their
own titles and take this description."

## Saving

- Saved: "Page saved", and the form stays with the saved values, without extra spaces. Nothing was
  changed: "No changes to save", without a request.
- An error of the API stands at its field, any other above the button.
- Leaving with something unsaved asks once. "Back to page titles" leads to the list.
- Two administrators at once: the later save stays, as in "Shop details". The journal has both.

## The journal

"Page changed" leads to `/page-titles`. Until now it led nowhere.

## Where the texts of the code come from

`SITE_PAGE_TEXTS` of `@swoosh/shared`, which the site uses too. There is one copy and no request for
it. The API does not change.

It is merged after MY-1023: before it a new title would show in the panel and not on the site.

## Tests

- The list: eight rows with own, half own and default texts; loading and a failure with a retry.
- The form: both fields full, one, none; the lines about the length below and above the advice; both
  limits and a line break; the preview of a plain page, of the home page, of an empty field and of a
  long text; "Use the default"; saving, no changes, an error at a field and above the button;
  leaving with something unsaved; an unknown word in the address.
- A guest, and a manager without a request. The way from the journal.
- Browser: an administrator changes a title, the API gives it back, and it is put back to the
  default. At 1280 and 375 pixels, with axe.
