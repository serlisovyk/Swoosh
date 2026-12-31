# "Download CSV" in the panel (MY-1009)

Date: 2026-12-31 · Status: approved

The button of stage 16 of the [admin panel](2026-12-27-admin-panel-design.md). The API and the
contents of the files: [orders and products as CSV](2026-12-30-csv-export-design.md). **[author]**
marks a decision of the author, **[proposed]** a choice of this document.

## The button

"Download CSV" stands above the tabs of the lists of orders and products, next to "New product" in
the products. **[proposed]**

- It takes the search, the filters, the tab and the sorting that are in the address now, without the
  page: the file has all pages. **[author]**
- The file is made in the browser from the text of the answer and saved as `orders-2026-12-31.csv`
  or `products-2026-12-31.csv`, by the date of the person's browser. **[author]** The UTF-8 mark at
  its start is that of the API, and there is exactly one. **[author]**
- Where the language of the browser writes decimals with a comma, the separator is `SEMICOLON`,
  otherwise `COMMA`; `Intl.NumberFormat` says which. **[author]**
- The query runs with `fetchPolicy: 'no-cache'`: the file has personal data and is never kept in the
  cache of the panel. **[author]**
- While a file is prepared, the button shows it, and a second press starts nothing. **[author]**

## When it is off

| Case                           | The reason above it                                            |
| ------------------------------ | -------------------------------------------------------------- |
| A guest on orders              | A guest can not download orders: the file holds personal data. |
| Nothing is found under filters | There is nothing to download: the list is empty.               |

A guest is told the first reason also when the list is empty. Products are downloaded by a guest
too. **[author]** Their query is open to anyone, so a session that ended meanwhile does not stop
their file: it saves what a guest may read, as the list itself shows it. **[proposed]**

## When it fails

A message appears as for any other action of the panel, and no file is saved.

| Case                      | Message                                                                |
| ------------------------- | ---------------------------------------------------------------------- |
| Over 10 000 under filters | The list is too long for one file. Narrow it by the search or filters. |
| More than 5 in a minute   | Too many requests. Try again a little later.                           |
| No connection             | The shop cannot be reached. Check the connection and retry.            |
| Session ended, on orders  | Only that of the panel; the sign-in opens, as for any request          |

The number 10 000 is not in the message: it lives in the API. **[proposed]**

## Not doing

A choice of columns, `.xlsx`, the file of subscribers (MY-1018). The button knows nothing about
orders or products, so that section takes it as it is.
