# Catalog menu

Task: MY-888. The menu that the header opens: the design of «Меню», cut down to what the API has.

## From 1200px

- The "Catalog" item of the header is a button. A click opens the menu under the header.
- Two columns: "All products" with the categories of the API under it, and New, Hits, Sale.
- It closes by Esc, a click outside, a click on a link and when the focus leaves it. After Esc the
  focus is on the button.

## At 768 and 360

- The burger opens a panel from the side: a black line "Catalog", "All products", the categories in
  a section that opens, New, Hits, Men's, Women's, Kids', Sale, the pages of the shop and Sign in.
- It closes by its cross, Esc, a click beside it and a click on a link.

## Both

- While the menu is open, the word Catalog and the burger are orange. The design takes this color on
  white, below the contrast rule; the exception covers these two.
- The link of the open page in the menu is orange and underlined. A link to a category is the open
  one on the catalog of that category, "All products" only without a category.

## Data

- The categories are read on the server and kept for minutes.
- No categories or no API: the menu has every other link, "All products" among them.
- Up to 100 categories with names of up to 100 characters: the menu scrolls, names wrap.
