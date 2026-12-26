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

## Promo code

What the API does: [promo codes](2026-12-23-promo-codes-design.md). The field is in the summary.

- Without a code: the field "Promo code" and "Apply promo code", side by side from 768 to 1199, one
  under the other otherwise. Enter applies too; a spinner while the code is sent.
- With a code: the code and "Remove". The sums have a line "Promo code <code>" with its discount
  between "Discount" and "Total" when it takes something off.
- A code that stopped fitting stays, with the reason under it and no line in the sums. It counts
  again by itself.
- A refused code shows why under the field; what was typed, the cart and its total stay. The
  reasons: unknown, switched off, expired, used up, only sale items, a sum below the minimum (no
  number), an empty field, more than 30 characters. More than 5 tries a minute: a text in the form,
  no toast.

## Not here

"You may also like". The way to the checkout: [checkout](2026-12-26-storefront-checkout-design.md).
