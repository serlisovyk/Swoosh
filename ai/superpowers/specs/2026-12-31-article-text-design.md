# One look of the text of an article (MY-1010)

Date: 2026-12-31 · Status: proposed

Part of stage 17 of the [admin panel](2026-12-27-admin-panel-design.md). The editor (MY-1012) shows
its preview with what is built here. **[proposed]** marks a choice of this document.

## Intent

The author of an article must see it as the site will show it. Two pieces of code that draw Markdown
would drift apart, and the preview would lie.

## Not doing

The editor and its preview, new Markdown (tables, footnotes), HTML inside Markdown: it stays text,
as today.

## What a reader of the site sees

Nothing new. The markup, the styles, the links and the pictures of an article stay as they are.

## Where the code goes

`@swoosh/ui` gets a component `MarkdownText`. **[proposed]** Markdown knows nothing about the shop,
and the package is where such components lie.

| Part                                                        | Where it is              |
| ----------------------------------------------------------- | ------------------------ |
| The parser, the styles of the text, the frame of a picture  | `MarkdownText`           |
| Headings that begin at level 2, under the title of the page | `MarkdownText`           |
| What a link is: `Link` of Next, a new tab for another site  | the app, `renderLink`    |
| Which photo an address names, and how it is drawn           | the app, `renderPicture` |

- `renderPicture` gets the address from the text and gives the picture, or nothing when there is no
  such photo. Then there is no empty frame either.
- A link without an address, which the parser leaves of `javascript:`, is plain text.
- `ArticleText` of the storefront stays as a thin component that gives its link and its picture. The
  old styles and helpers are removed.

The panel is not touched here: its link and picture come with the editor.

## Approaches

- _A component of `@swoosh/ui`._ Picked. One folder and one dependency in a package that already has
  its tests and its Storybook.
- _A new package._ The same code plus its own settings, tests and README, for one component.
- _The page of the site inside the panel, in a frame._ An exact preview for free, but the site would
  need an address that shows unsaved text, and it forbids to be framed.

A new dependency of `@swoosh/ui`, `react-markdown`, needs the author's yes. It is already in the
project.

## What was tried before writing this

- The storefront was built with such a component. The parser stays on the server: it is in no file
  of the browser, and the size of the scripts is the same. The styles grow by 0.2 kB.
- The tests of `@swoosh/ui` can not load the parser as they run now. They switch to ES modules, as
  in the other packages with components. One old test, of the slider, needs a small change for it.

## Tests

- `@swoosh/ui`: headings, a link without an address, HTML as text, a picture with and without a
  photo. They move from the storefront. A story shows every element of the text.
- Storefront: an inner and an outside link, a photo by its file, a lost photo and one that is not
  ready.
- By hand: the HTML of an article before and after is the same, and so are the screens at 1280 and
  375px. The size of the scripts and Lighthouse are not worse.
