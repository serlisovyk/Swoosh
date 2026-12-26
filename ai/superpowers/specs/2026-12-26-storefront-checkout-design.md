# Checkout of the storefront

MY-909, MY-910, MY-911. What a buyer sees: pickup from a shop or a courier, payment online or on
receipt. The API: [orders](2026-12-24-orders-design.md), [delivery](2026-12-23-delivery-design.md),
[online payment](2026-12-24-payments-design.md). The look follows the Figma design at 360, 768
and 1920.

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
- "Your order": the lines with a quantity that can be changed, the sums, "Delivery:", payment online
  by card, by card on receipt (chosen) or in cash on receipt, the consent, the captcha and "Place
  order". Enter in a quantity sends nothing.
- Loading: blank boxes, also while the address of a signed-in buyer is read. Not reachable: a text,
  with "Try again" for the cart. An empty cart leads to `/cart`.

## Delivery

- Two ways: "Pickup from a shop" (chosen first, free) and "Courier". The price stands next to the
  way: "Free", or the price of the courier.
- The shops stand under pickup with an indent, only while it is chosen; the first one is chosen.
- With the courier the address stands between the names and email: company (optional), region, city,
  street, postal code, house with the flat, the others required, at most 100 characters each.
- A signed-in buyer finds the address of the account in these fields. When it cannot be read, they
  are empty and the form works. Switching the way keeps what was typed.
- For a signed-in buyer "Save this address to my account", not marked. The address is saved after
  the order is accepted; a failed saving changes nothing and says nothing. A guest has no such box:
  with "Create an account" the API keeps the address.
- The sums: subtotal, discount, promo code, delivery, total. They change at once with the way and
  the cart. The courier is free when subtotal minus discount and promo code reaches the threshold of
  the API; below it, with the courier chosen, "Add $X more for free delivery". The cart page shows
  no delivery.

## Sending

- A filled form has one `requestId`, kept for every new try, so it gives one order.
- With pickup the shop is sent and no address, with the courier the address and no shop.
- The total sent is the total on the screen, delivery included. While a change of the cart waits or
  is on its way, the press saves it, orders nothing and asks to check and send again.
- A refusal keeps what was typed, the password excepted, as in every form. A field error stands
  under its field, also a part of the address, a shop error at the shops. A changed, emptied or
  unavailable cart is read again and the form says so; a changed total also reads the delivery
  prices again, so an old price does not refuse the order twice. Too many tries and a lost
  connection: the texts of the other forms.
- Success leads to `/checkout/success?order=<requestId>`, which replaces `/checkout`; the cart is
  empty everywhere. With "Online by card" that page then asks for the payment and leaves for the
  page of Stripe, so "Back" from there leads to the order, not to the form. It asks by itself only
  this once: a return or a reload starts no second payment.

## `/checkout/success`

"Order placed": thanks, number, date, total, payment, the lines with quantity and sum, subtotal,
discount and promo code when there are any, delivery price and method with the shop, payment, total,
and a line that the details were sent by email; a guest also reads that the letter tells about the
account, as the page must not say whether the email was free. A reload shows the same and orders
nothing. An unknown, wrong or missing id: "Order not found" and a link to the catalog. Not
reachable: a text and "Try again". The order is read by the browser: the API gives 30 such reads a
minute to one address, and the server of the storefront is one address for all buyers.

A line also names its color and size, unlike the design: two sizes of a model would look the same.

## The payment of an order paid online

The same on every page of one order: `/checkout/success`, `/account/orders/[id]` and `/order`. Only
`paymentStatus` of the API says that an order is paid, never an address.

| The order                                     | What stands there                             |
| --------------------------------------------- | --------------------------------------------- |
| `PAID`                                        | the payment arrived                           |
| `UNPAID`, `PROCESSING`, back from the payment | waiting for the answer of the payment service |
| `UNPAID`, `PROCESSING`, otherwise             | not paid, waits 2 hours, "Pay now"            |
| anything else                                 | nothing more than the page shows without it   |

- While waiting the page asks the API again every 5 seconds, 6 times, not while it is hidden. Then:
  a letter will come when the payment arrives, and "Check again", which waits anew.
- The text is a status that screen readers announce, with an icon of its own for each state.
- "Pay now" is busy from the press until the browser leaves. A refusal because the order has changed
  reads the order again; "This order can no longer be paid." stays if it still looks unpaid. Another
  failure shows its message, and the button stays.

## `/payment/success` and `/payment/cancelled`

Stripe returns to these two, with no id. Before leaving, the site keeps the address of the order
page in the storage of the tab, and both lead back to it, replacing themselves in the history; from
`success` the address also gets `from=payment`. Without a kept address (another device, a new tab)
they show "Payment": the state of the order is in the letter and in "My orders", with links to "My
orders" and the catalog.

None of these pages is for search engines.
