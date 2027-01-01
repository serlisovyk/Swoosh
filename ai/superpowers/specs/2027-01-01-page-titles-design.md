# The titles and the descriptions of the pages (MY-1022)

Date: 2027-01-01 · Status: proposed

The first task of stage 22 of the [admin panel](2026-12-27-admin-panel-design.md): the API. The site
reads them in MY-1023, the panel changes them in MY-1024. **[author]** marks a decision of the
author, **[proposed]** a choice of this document.

## Intent

The title and the description of a page are what a person sees in Google and in the preview of a
link. They are corrected often, and today every word needs a release.

## Not doing

The titles of products, articles and categories: they come from the records. Key words. The picture
of a link. Making or deleting a page. The pages of the site and of the panel.

## The pages

Eight **[author]**; the list is in the code. A page is added with a migration, never by the API.

| Page           | Address         | Title today                | The browser shows                          |
| -------------- | --------------- | -------------------------- | ------------------------------------------ |
| `HOME`         | `/`             | `Original sneakers online` | `Swoosh Store \| Original sneakers online` |
| `CATALOG`      | `/catalog`      | `Catalog`                  | `Catalog \| Swoosh Store`                  |
| `BLOG`         | `/blog`         | `Blog`                     | `Blog \| Swoosh Store`                     |
| `ABOUT`        | `/about`        | `About us`                 | `About us \| Swoosh Store`                 |
| `DELIVERY`     | `/delivery`     | `Delivery and payment`     | and so on                                  |
| `CONTACTS`     | `/contacts`     | `Contacts`                 |                                            |
| `CUSTOM_ORDER` | `/custom-order` | `Custom order`             |                                            |
| `PRIVACY`      | `/privacy`      | `Privacy policy`           |                                            |

- The name of the shop is never a part of the saved title: the site adds it, as today. On the home
  page it stands first. **[proposed]**
- The titles of `CATALOG` and `BLOG` are for the plain first page. `/catalog/men`, a category, a
  search, a topic of the blog and every next page keep the titles they make from their names.

## What is kept

A module `modules/platform/page-titles` with the table `page_titles`: `page`, the key, and `title`
and `description`, both empty at the start. The migration writes the eight rows.

An empty value means "the text of the site". Each of the two is on its own: a page may have its own
title and the common description.

**Where the text of the site lives**

- _In `@swoosh/shared`, one constant for the eight pages._ Picked. **[proposed]** The site uses it
  when the value is empty or the API is silent, and the panel shows it beside "Use the default".
  There is one copy, and no request for it.
- _In the database, written by the migration._ One place to read, but the site needs a spare text
  when the API does not answer, and that is a second copy.
- _In the site, as today._ The panel could not show what "the default" is.

The texts move in this task, with the site reading them from there: MY-1023 and MY-1024 can then run
side by side. The pages look the same after it.

## The requests

| Operation                                            | Who              | What it does                    |
| ---------------------------------------------------- | ---------------- | ------------------------------- |
| `pageTitles`                                         | anyone           | The eight pages, in their order |
| `updatePageTitle(input: {page, title, description})` | an administrator | Replaces both; empty clears one |

- Open to anyone: the site shows these texts to everyone, and the guest of the panel sees the form.
- One query for all pages: the site asks once and keeps the answer.
- The title has up to 100 characters, the description up to 300, each in one line; the limits are
  constants in `@swoosh/shared`. **[proposed]** Google cuts at about 60 and 160. That is advice, and
  the panel gives it; the limit only stops a mistake.
- Spaces around the text are cut, and a text of spaces alone is empty.
- Any other characters are kept as they are, `<` and quotes too: the site escapes them.
- A page that is not on the list is refused by the schema, with the names it knows.
- Two administrators at once: the last one wins, as in "Shop details".

## Journal

One action, `PAGE_TITLE_CHANGED`, in the section `SHOP`, which only administrators read. The subject
is the page, such as "Delivery". `TITLE` keeps the text before and after, `DESCRIPTION` only tells
that it changed, as for a product. A change without a difference writes nothing. The entry is in the
transaction of its change.

- _A section of its own._ A filter for entries that appear a few times a year.

The panel gets the words for the action here. The entry leads nowhere until MY-1024.

## Tests

- API, integration: eight empty pages at the start; a saved title and description; one of them
  cleared; spaces only; both limits; a line break; `<` and quotes; an unknown page.
- The entry of the journal with each field, and none without a difference.
- A manager, a buyer and a guest change nothing; a guest reads.
- Site: the eight pages have the same titles and descriptions in their HTML as before.
