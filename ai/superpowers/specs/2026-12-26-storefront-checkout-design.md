# Checkout of the storefront

MY-909. What a buyer sees: pickup from a shop, payment on receipt. The API:
[orders](2026-12-24-orders-design.md). The look follows the Figma design at 360, 768 and 1920.

## `/cart`

The summary ends with "Checkout", a link to `/checkout`. While a line cannot be bought as it is, a
text stands there instead and asks to change the quantity or remove the line.

## `/checkout`

- The form: first name, last name, email, phone, all required; "Create an account" with its
  password, for a guest; a comment. Above it: "Sign in" for a guest, which comes back here, and the
  promo code of the cart.
- A signed-in buyer sees name, email and phone of the account: the first word of the name is the
  first name, the rest the last name. The fields appear when the session is known. Signing in or out
  starts the form anew.
- "Your order": the lines with a quantity that can be changed, the sums of the cart, pickup with its
  shops, free, the first one chosen, payment by card (chosen) or in cash on receipt, the consent,
  the captcha and "Place order". Enter in a quantity sends nothing.
- Loading: blank boxes. Not reachable: a text, with "Try again" for the cart. An empty cart leads to
  `/cart`.

## Sending

- A filled form has one `requestId`, kept for every new try, so it gives one order.
- The total sent is the total on the screen. While a change of the cart waits or is on its way, the
  press saves it, orders nothing and asks to check and send again.
- A refusal keeps what was typed, the password excepted, as in every form. A field error stands
  under its field, a shop error at the shops. A changed, emptied or unavailable cart is read again
  and the form says so. Too many tries and a lost connection: the texts of the other forms.
- Success leads to `/checkout/success?order=<requestId>`, which replaces `/checkout`; the cart is
  empty everywhere.

## `/checkout/success`

"Order placed": thanks, number, date, total, payment, the lines with quantity and sum, subtotal,
discount and promo code when there are any, delivery price and method with the shop, payment, total,
and a line that the details were sent by email; a guest also reads that the letter tells about the
account, as the page must not say whether the email was free. A reload shows the same and orders
nothing. An unknown, wrong or missing id: "Order not found" and a link to the catalog. Not
reachable: a text and "Try again". The order is read by the browser: the API gives 30 such reads a
minute to one address, and the server of the storefront is one address for all buyers.

A line also names its color and size, unlike the design: two sizes of a model would look the same.

Neither page is for search engines.

## Not here

The courier with its address (MY-910), online payment (MY-911).
