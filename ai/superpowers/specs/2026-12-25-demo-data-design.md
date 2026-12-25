# Demo data

MY-934. What `pnpm demo:create` in `apps/api` puts into a development database.

## What it creates

| What       | How much | What is in it                                                        |
| ---------- | -------- | -------------------------------------------------------------------- |
| Categories | 5        | Lifestyle, Running, Basketball, Skateboarding, Training              |
| Products   | 48       | invented names and their slugs, prices in cents of $39 to $219       |
| Photos     | ~170     | 3 to 5 for a product, one product with 10, one with 1, one with none |
| Articles   | 18       | 4 published in every topic, 1 draft, 1 scheduled; all with a cover   |
| Reviews    | ~45      | published on ~16 products, 1 to 7 on each; some with photos          |
| Pending    | 2        | reviews that wait for a check                                        |
| Orders     | ~9       | what gives the reviews their right, and 2 of the demo customer       |
| Promo code | 1        | `DEMO10`, 10 percent                                                 |
| Accounts   | 9        | administrator, customer, 7 reviewers, all at `example.com`           |

- Products: all four genders; several materials, countries and release years, each also missing
  somewhere; about 12 with a discount, 8 new, 8 hits, 3 sold out, 2 withdrawn; one with 8 colors.
  The catalog shows 46: four pages of 12. Most products have no rating.
- One article has a table, a code block and pictures in its text.
- `demo-admin@example.com` has the role `ADMIN`. `demo-customer@example.com` has one completed
  order, with a product that they have not reviewed yet, and one order in work.

## Pictures

Every picture has a name, such as `low-brick` or `cover-1`: 24 of shoes (3 silhouettes in 8 color
ways) and 6 of covers. The command takes `apps/api/demo-pictures/<name>.webp` when that file is
there and otherwise draws the picture: SVG shapes turned into PNG by `sharp`, flat illustrations
with side marks that copy no brand. The other views of a product, mirrored, close and as a pair, are
made from the same picture. So a real picture replaces a drawn one by adding a file. It reaches a
database that is filled after that: a finished record keeps its photos.

Nothing is downloaded. They go the way of the administrator's pictures: upload link, `PUT`, check,
then the sizes in WebP.

## Passwords

`DEMO_PASSWORD` in the environment of the command, 6 to 128 characters: the password of the
administrator and the customer. It is needed only while one of the two does not exist. The reviewers
get random passwords that nobody sees. An existing account is never changed.

## A second run

It changes nothing after a complete run, and finishes a run that stopped. A record is looked up by
its own key before anything is written:

| Record     | Ours when the key and these match | Unfinished when                  |
| ---------- | --------------------------------- | -------------------------------- |
| category   | slug or name                      | never: one request               |
| product    | slug, name and description        | it has no photo, or see below    |
| article    | slug, title and summary           | it has no cover, or see below    |
| account    | email                             | never                            |
| order      | a fixed `requestId`               | still in work, if to be complete |
| review     | a reviewer account and a product  | still pending, if to be public   |
| promo code | code                              | never                            |

- A product or an article whose slug is taken by a record that does not match belongs to the author:
  it is left as it is, no review or order is made for it, and the log names it.
- A demo record is also unfinished when a photo that the command wrote, known by its description, is
  not `READY`. One request puts a new picture in its place; other photos stay. A review of a
  reviewer with such a photo gets a new one the same way.
- The product without photos gets its stock while every size is at 0.
- What the author made by hand is never changed or deleted. A category of theirs with such a slug or
  name is used as it is; an account or a promo code with such a key stays.
- An edit of the photos, price or stock of a finished demo record stays. After a changed name,
  title, description or summary the record counts as the author's. A deleted article is made again,
  and so is a record whose slug was changed. A demo product whose photos the author removed all of
  gets them back.
- A cart of the demo customer that holds something is not touched: the customer then gets no new
  order, and the log says so.

## Where it refuses

Before the first query the command checks all of these and stops with the reason unless every one
holds. There is no flag that skips it.

- `NODE_ENV` is `development` or `test`.
- The host that `pg` connects to for `DATABASE_URL` is `localhost`, `127.0.0.1` or `::1`. It is read
  from a `pg` client, so `?host=` and `PGHOST` are seen too.
- `S3_ENDPOINT` is set and its host is one of the same three.

It is a list of what is allowed: a missing variable or an unknown host refuses. It cannot see a
tunnel that brings a remote database to `localhost`.

## What leaves the computer

Nothing. The command has no mail sender, no job queue and no Stripe client: letters are not even
rendered, whatever `.env` holds, and orders are paid in cash.
