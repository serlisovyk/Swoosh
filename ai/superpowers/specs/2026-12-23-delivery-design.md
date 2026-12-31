# Delivery: design

MY-845. How a buyer can get an order and what it costs. The shops and the prices are in the database
since [the data of the shop](2026-12-31-shop-data-design.md), which replaces what is said here about
constants.

## Methods

- `PICKUP`: the buyer takes the order in one of the two shops, for free.
- `COURIER`: to the address that the buyer types. One price for every address, free when the
  products of the order cost enough.

The shops, the price and the sum that makes the courier free are constants of `modules/delivery`. No
other service is asked, and the administrator does not change them.

## Operation

`delivery`, for anyone:

| Field             | What it is                                              |
| ----------------- | ------------------------------------------------------- |
| `shops`           | `id`, `name`, `address` and `openingHours` of each shop |
| `courierPrice`    | the price of the courier, in cents                      |
| `freeCourierFrom` | the sum of the products from which it is free, in cents |

## Price

The server counts it from the method and the sum of the products. Exactly `freeCourierFrom` is
already free, one cent less is not. No operation takes a price from a client. An
[order](2026-12-24-orders-design.md) adds the price to its sum and keeps the method with the shop or
the address.
