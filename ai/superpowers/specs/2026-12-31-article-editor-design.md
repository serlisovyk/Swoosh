# The editor of an article (MY-1012)

Date: 2026-12-31 · Status: approved

Ends stage 17 of the [admin panel](2026-12-27-admin-panel-design.md). The list is
[MY-1011](2026-12-31-article-list-design.md), the look of the text is
[MY-1010](2026-12-31-article-text-design.md). **[author]** marks a decision of the author,
**[proposed]** a choice of this document.

## Intent

Articles come from a script. The owner writes one in the panel, sees it as the site will show it and
puts it on the site, without knowing Markdown by heart.

## Not doing

Joint editing, a history of versions, publication at a set time **[author]**, a copy of unsaved text
in the browser, shortcuts of the keyboard, dragging a photo into the text, a new library.

## The pages

| Address     | What it is                                           |
| ----------- | ---------------------------------------------------- |
| `/blog/new` | an empty form, from "New article" above the list     |
| `/blog/:id` | the form of a saved article, from its title in a row |

A title in the list led to the site until now. It leads to the form, as in the products; the link to
the site moves to the page of the article. **[proposed]** Withdrawal and deletion stay in the list.

## Fields

| Field   | Rules                                                                                 |
| ------- | ------------------------------------------------------------------------------------- |
| Title   | Required, up to 150 characters                                                        |
| Address | Required, up to 100, unique; follows the title of a new article until it is edited    |
| Topic   | "News", "Articles", "Tips", "Reviews"                                                 |
| Summary | Required, up to 300; "Shown in the list of articles."                                 |
| Cover   | Optional, one photo with a description: the photo block of a product, limited to one  |
| Text    | Required, up to 30,000 with a count under it: "1,240 of 30,000"; a longer one is kept |
|         | in the field and refused before it is sent                                            |

- An error of the API stands at its field, as in the product. A changed address of a published
  article: "Links to the old address will stop working."
- Leaving with something unsaved asks first, as in the product.

## The text and its preview

Side by side on a wide screen. On a narrow one two buttons, "Write" and "Preview", switch them.

- The preview is `MarkdownText` of `@swoosh/ui`, the code of the site. It may fall behind fast
  typing, the field never waits for it.
- Buttons above the text: "Heading", "Bold", "Link", "List", "Photo". They wrap what is selected, or
  put a sample there and select it. Ctrl+Z takes a button back.
- **"Photo"** opens a dialog: a file and a description, both required. "Add photo" sends the file
  and puts `![description](fileId)` at the cursor. A failure stays in the dialog. **[proposed]**
- The preview shows a photo from the file of the person until the site has its sizes. A photo that
  is still processed on a reopened page: "This photo is being processed." No broken picture.

**Which photos an article has** is read from its text when it is saved: what was removed from the
text leaves the article. The preview draws only the photos found this way, so it can not show one
that will not be saved.

| In the text                           | At the field "Text"                              |
| ------------------------------------- | ------------------------------------------------ |
| A photo without a description         | "Describe every photo"                           |
| A description over 200 characters     | "A description is up to 200 characters"          |
| More than 20 photos                   | "Up to 20 photos in an article"                  |
| An id that is neither saved nor added | "The text names a photo that is not here"        |
| The file of the cover                 | "The cover can not be repeated in the text"      |
| A file added more than a day ago      | "This file waited too long. Add the photo again" |

## Saving

| The article            | Buttons                    |
| ---------------------- | -------------------------- |
| New, or a draft        | "Save draft" and "Publish" |
| Published or scheduled | "Save"                     |

- A published one says above the form: "This article is on the site. A change shows there within a
  few minutes."
- "Publish" saves and publishes in one request: both or neither. It does not ask, its button says
  what happens.
- A new article opens at `/blog/:id` after its first save. Messages: "Draft saved", "Article
  published", "Article saved". Nothing changed: "No changes to save".
- **Someone changed the article meanwhile:** "Someone changed this article while you were editing.
  Nothing was saved.", with "Show the new version" and "Save mine anyway", as in the product.
  - _With a version of the article._ Picked. **[proposed]** The text is one field, so without it the
    last save silently removes hours of work of another person. A column and the code of the
    product, which moves to the shared code.
  - _The last save wins._ Less code, enough for a shop with one administrator.

## Who sees it

| Who           | The page                                                 |
| ------------- | -------------------------------------------------------- |
| Administrator | works                                                    |
| Manager       | "This section is for administrators only."               |
| Guest         | the filled form with its preview; fields and buttons off |

**Does a guest read the text of a draft?**

- _Yes._ Picked. **[proposed]** `adminArticle` opens to anyone, as `adminProduct` did. The title and
  the summary of a draft are open already, and a visitor of the portfolio sees the editor in any
  state. Anyone who asks the API reads an unpublished text.
- _Only of published ones._ A draft of a guest is then a page with a reason instead of the form, and
  the API needs a check by state.

## The API

- `createArticle` takes `cover` and `photos` too, so a new article with photos is one request.
- `createArticle` and `updateArticle` take `publish: true`: the article is saved and published in
  one transaction. Left out, the publication stays as it is. `publishArticle` stays for the list.
- `Article.version` grows with each saved change. `updateArticle` takes the `version` that was read;
  an older one is `version: CHANGED`, as in the product.
- `adminArticle` is open to anyone.

## Journal

| Action            | Changes                                                      |
| ----------------- | ------------------------------------------------------------ |
| `ARTICLE_CREATED` | none                                                         |
| `ARTICLE_CHANGED` | `TITLE`, `SLUG`, `TOPIC`: before, after                      |
|                   | `SUMMARY`, `TEXT`, `COVER`, `PHOTOS`: only that they changed |

"Publish" writes `ARTICLE_PUBLISHED` beside them. A save without a difference writes nothing.
Entries of an article lead to its page, except for a deletion. One migration: the version, the
actions and the fields.

## Approaches to the field

- _The plain text area with buttons._ Picked. No library, the text is what is saved.
- _An editor that hides Markdown (Tiptap, Lexical)._ Easier for a person who never saw Markdown, but
  a library of its own, and its Markdown has to match what the site reads.
- _A Markdown editor with a toolbar (`@uiw/react-md-editor`)._ Brings its own preview, which is not
  the one of the site.

## What was tried before writing this

- The buttons insert with `document.execCommand('insertText')`: Ctrl+Z works after it in Chromium.
  After `setRangeText`, the newer way, it does not. The command is marked as deprecated; if a
  browser drops it, the button falls back to the plain insertion.
- The parser of Markdown adds about 40 kB (gzip) to 273 kB of the panel. It is not loaded apart: the
  panel has no pages that are.
- Typing in a text of 30,000 characters was not measured. The plan begins with it.

## Tests

- API, integration: an article with a cover and photos in one request; `publish` with its entries; a
  failed photo leaves nothing saved; an old version; a photo removed from the text; a guest reads a
  draft and changes nothing.
- Panel: each button with and without a selection, a photo at the cursor, each line of the table of
  photos, saving and publishing, the conflict, leaving unsaved, a guest and a manager.
- Browser: an administrator writes an article with two photos, publishes it and finds both on the
  site.
