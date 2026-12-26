# Cart of the storefront

MY-907. What a buyer sees. The API: [cart](2026-12-23-cart-design.md). The look follows the Figma
design at 360, 768 and 1920.

## Header

The cart icon shows the number of pairs, the sum of the quantities of all lines; its name says it:
"Cart, 3 pairs". An empty, loading or unreachable cart shows no number.

## Product page

Under the price: the quantity and "Add to cart".

- Without a chosen size a press says "Choose a size" at the sizes and sends nothing.
- The quantity goes up to the stock of the size, and to 10.
- After success a toast; while the chosen size is in the cart the icon of the button has a check.
  More pairs may be added.
- A sold out or withdrawn product has no button.

## `/cart`

- A line: photo, name with a link to the product, color, size, price, quantity, sum, a remove
  button. Below 768 a line is a small card without the sum.
- The summary: subtotal, discount when there is one, total. Beside the lines from 1200, under them
  below.
- "Clear cart" removes every line at once, without a question.
- A line says why it cannot be bought as it is: "Only 2 left", "Sold out", "No longer on sale". The
  last two have no quantity.
- Loading: blank boxes. Not reachable: a text and "Try again". Empty: a text and a way to the
  catalog.

## Errors

A refused change shows why in a toast, and the numbers are those of the server again: a full cart,
not enough pairs in stock, a product that is not on sale.

## Not here

Promo code (MY-908), checkout (MY-909), "You may also like".
