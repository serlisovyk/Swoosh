# Demo products in the shop on the server (MY-1092)

The data and the rules of a run are those of `2026-12-25-demo-data-design.md`. This says what
changes so that the same command can fill the shop on the server, once.

## The command

`demo:create` reads one more variable, `DEMO_ADMIN_EMAIL`: the email of an administrator who is
already in the database.

| `DEMO_ADMIN_EMAIL`              | Database and storage | What happens                              |
| ------------------------------- | -------------------- | ----------------------------------------- |
| not set                         | local                | as before, `demo-admin` is created        |
| not set                         | remote               | refused, as before                        |
| an administrator                | any                  | filled, `demo-admin` is not created       |
| nobody, or not an administrator | any                  | refused before the first record and photo |

The named administrator moderates the reviews and completes the orders. Their account does not
change. `DEMO_PASSWORD` is still needed on the first run: it is the password of `demo-customer`.

The command for the browser tests does not read the variable and stays local.

## What the shop gets

| Records    | In the admin panel | On the storefront                       |
| ---------- | ------------------ | --------------------------------------- |
| Categories | 5                  | 5                                       |
| Products   | 41                 | 39, two of them sold out                |
| Articles   | 18                 | 16; one is a draft, one waits for 2030  |
| Reviews    | 47                 | 45 of 15 products; two wait for a check |
| Customers  | 8                  | the 7 authors of the reviews by name    |
| Orders     | 9                  | 2 in the account of `demo-customer`     |
| Promo code | `DEMO10`, 10%      | works in the cart                       |

The photos go to R2 the way a photo from the admin panel does: 179 of the products and the covers of
the articles to the public bucket, 8 of the reviews to the private one.

The run sends no letter and no message of the bot, and writes nothing to the journal. After it the
accounts are ordinary ones: a new status of the open order, or a password reset, sends a letter to
an address of `example.com`, which Resend refuses. The orders and the reviews get the day of the
run. The storefront shows the products within minutes, when its cache expires.

## When it stops halfway

A next run creates what is missing. A product or an article left without its photos is deleted in
the admin panel first. A review that stopped before it was published stays on moderation. To undo
everything, the copy of the database made before the run is brought back; the files stay in R2.
