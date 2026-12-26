# Order history and the page of an order

MY-912. What a person sees. The answers of the API are in
[orders: history and statuses](2026-12-24-order-statuses-design.md); the menu of the account in
[the account](2026-12-26-account-design.md). The look follows the Figma design at 360, 768 and 1920.

## `/account/orders`

- "Order history": the orders of the person, the newest first, 10 on a page. The page is in the
  address, `?page=2`: a wrong number is the first page, a number past the end leads to the last one.
- An order: `#number`, date, status, total and a link to its page, named "View order #10011". From
  768px a row under column names, below it a card with labels and the link "View order".
- No orders: a text and a link to the catalog.
- While the email is not confirmed, a notice says that orders placed without signing in appear here
  after the confirmation, with "Send the letter again".
- The list is read again each time it is opened, so a new order is in it.

## `/account/orders/[id]`

- "Order #10011", "Placed on <date>", the status and "Back to orders", which leads to the list.
- The lines: name, color, size, `×quantity`, sum, at the prices of the order. The name leads to the
  product; a product that is no longer sold has no link.
- Subtotal, discount and promo code when there are any, delivery, delivery method with the shop,
  payment method, the state of the payment of an order paid online, total.
- Above the table, for an order paid online: its payment, as
  [the checkout](2026-12-26-storefront-checkout-design.md) says.
- The recipient: name, the address of a courier or the shop with its address of a pickup, phone,
  email, and the comment when there is one.
- "My orders" stays marked in the menu.

## `/order?token=…`

The link of the letters. The same order for anyone who has the link, without the menu of the account
and "Back to orders". The token only reads and pays this order; the storage of the tab keeps it for
the way back from the payment. Not for search engines.

## States

- Someone else's, unknown, malformed or missing id or token: "Order not found" and a link to the
  catalog.
- Not reachable or too many tries: a text and "Try again".
- Loading: blank boxes.

Orders are read by the browser: they are personal, and the API gives 20 reads by a token a minute to
one address, and the server of the storefront is one address for all people.

## Statuses

| Status                    | Text                                                       |
| ------------------------- | ---------------------------------------------------------- |
| `PROCESSING`              | Processing, orange                                         |
| `COMPLETED`               | Completed, green                                           |
| `CANCELLED`               | Cancelled, red                                             |
| Payment, when paid online | Not paid, Paid, Being refunded, Refunded, or Refund failed |

A change of the status is seen when the list or the page of the order is opened again.

## Differences from the design

- A line names its color and size: two sizes of a model would look the same.
- The date has no time, as elsewhere in the shop.
- The card of the recipient also has the comment.

## Not here

Leaving a review (MY-915).
