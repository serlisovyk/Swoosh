# The list of articles (MY-1011)

Date: 2026-12-31 · Status: approved

Part of stage 17 of the [admin panel](2026-12-27-admin-panel-design.md). Creating and changing an
article is MY-1012. **[author]** marks a decision of the author, **[proposed]** a choice of this
document.

## Intent

Articles come from a script, and nobody sees which of them are drafts. The owner sees all of them,
puts one on the site, takes it off or deletes it.

## Not doing

The editor, publication at a set time **[author]**, comments, a search, tabs by state, articles in
the search of Ctrl+K: a shop has tens of articles, not thousands.

## The page

`/blog`, a new group "Content" of the menu after "Catalog". The newest created article is first, 20
on a page.

| Column  | What is in it                                                                     |
| ------- | --------------------------------------------------------------------------------- |
| Article | The cover, the title; a published one links to its page on the site, in a new tab |
| Topic   | "News", "Articles", "Tips", "Reviews"                                             |
| State   | A dot and "Published", "Draft" or "Scheduled"                                     |
| Date    | Of publication; empty for a draft                                                 |
|         | "Publish" or "Withdraw", and "Delete"                                             |

- Above it: a filter by topic. The topic and the page live in the address, as in the other lists.
- Under the title: "The site shows a change within a few minutes."
- Loading, a failure with a retry, "No articles yet", "No articles match" with a button that clears
  the filter: as in the other lists.
- On a phone a row is a card with the same facts.
- **Scheduled:** the API can publish later, the panel does not offer it. Such an article shows its
  future date and has "Publish now" and "Withdraw". **[proposed]**

## Actions

Each asks first and says what will happen.

| Action     | The question                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------- |
| "Publish"  | "Publish “How to clean suede”? Everyone will see it on the site."                                  |
| "Withdraw" | "Take “How to clean suede” off the site? It becomes a draft. Published again, it gets a new date." |
| "Delete"   | "Delete “How to clean suede” with its photos? This can not be undone."                             |

- Done: a message, and the row shows the new state. The focus stays in the row; after a deletion it
  goes to the next one. The last row of a page is deleted: the page before it opens.
- An article that is already gone: the message, and the list is read again.
- A failure stands in the dialog, which stays open.

## Who sees it

| Who           | Menu     | The page                                         |
| ------------- | -------- | ------------------------------------------------ |
| Administrator | the link | works                                            |
| Manager       | no link  | "This section is for administrators only."       |
| Guest         | the link | the list; buttons are off, with the usual reason |

**Does a guest see drafts?**

- _Yes, in the list._ Picked. **[proposed]** `adminArticles` opens to anyone, as `adminProducts`
  with its drafts did. A visitor of the portfolio sees all states of the section, and there is one
  request instead of two. Open are the title, the summary and the cover of a draft. Its text is in
  `adminArticle`, which stays closed; MY-1012 decides about it.
- _No, only published ones._ Nothing unpublished gets out, but the page of a guest then has no
  drafts to show, and needs a request or a filter of its own.

## Journal

A new section `ARTICLES`, for administrators only, as products and categories are. The subject is
the title.

| Action              | Written when                         |
| ------------------- | ------------------------------------ |
| `ARTICLE_PUBLISHED` | a draft or a scheduled one goes live |
| `ARTICLE_WITHDRAWN` | an article becomes a draft           |
| `ARTICLE_DELETED`   | an article is deleted                |

- Each entry is in the transaction of its change. An action that changes nothing writes nothing:
  publishing what is published, withdrawing a draft.
- An entry leads to `/blog`, except for a deletion.
- A request with a later moment, which only the API can send, is written as `ARTICLE_PUBLISHED` too.
- Creating and changing get their entries with the editor. **[proposed]** One migration here, one
  there.

## Shared code

The names of the topics move from the storefront to `@swoosh/shared`: both write them now.

## Tests

- API, integration: each action with its entry; an action that changes nothing; a deletion that
  fails leaves no entry; a guest reads the list and not the text, and changes nothing; a manager is
  refused.
- Panel: each state with its buttons, the three questions, a failure in the dialog, an article that
  is gone, the last row of a page, the filter in the address, a guest and a manager.
- Browser: an administrator publishes a draft, finds it in the blog, withdraws it, and it is gone
  from there.
