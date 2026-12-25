# Demo data

Status: approved by the author, 2026-12-25 · MY-934

What `pnpm demo:create` in `apps/api` puts into a development database.

The script is temporary. It fills the local shop while the site is being built. Later the author
enters the real catalog in the admin panel and the script is deleted, so it is kept as simple as
possible and easy to remove.

## Decided by the author

- The pictures are photos of real sneakers from Amazon Berkeley Objects. The repository holds only
  their list; the command downloads them.
- The photos then live in the storage of the shop like any other picture, put there through the
  usual services.
- One `DEMO_PASSWORD` for the administrator and the customer.
- `demo-admin@example.com` is created even when there is another administrator.
- A local database and storage only, with no way around the refusal.

## What it creates

| What       | How much | What is in it                                                      |
| ---------- | -------- | ------------------------------------------------------------------ |
| Categories | 5        | Lifestyle, Running, High-Tops, Skateboarding, Training             |
| Products   | 41       | invented names and their slugs, prices in cents of $39 to $219     |
| Photos     | 179      | up to 10 for a product, each with a text of what is seen           |
| Articles   | 18       | 4 published in every topic, 1 draft, 1 scheduled; all with a cover |
| Reviews    | ~45      | published on ~14 products, 1 to 7 on each; some with photos        |
| Pending    | 2        | reviews that wait for a check                                      |
| Orders     | ~9       | what gives the reviews their right, and 2 of the demo customer     |
| Promo code | 1        | `DEMO10`, 10 percent                                               |
| Accounts   | 9        | administrator, customer, 7 reviewers, all at `example.com`         |

- Products: all four genders; several materials, countries and release years, each also missing
  somewhere; some with a discount, new, hits, sold out or withdrawn. The catalog shows 39: four
  pages of 12. Most products have no rating.
- What the storefront has to show: six products with 3 colors, one of them with ten photos, one with
  a color that is sold out; a product with one photo and one without any. A color of a product has
  one size fewer than the color before it, and its own stock.
- One article has a table, a code block and pictures in its text.
- `demo-admin@example.com` has the role `ADMIN`. `demo-customer@example.com` has one completed
  order, with a product that they have not reviewed yet, and one order in work.

## Pictures

Source: [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html), CC
BY 4.0, credited in `data/ATTRIBUTION.md`. Only shoes of Amazon's own brands were chosen, each photo
looked at for a logo, a brand word and a size label. Names, descriptions and alternative texts are
our own and follow what the photo shows.

`data/photos.data.ts` lists the paths of the photos of each product, about 51 MB in all. A picture
is named by the product and its number, such as `harbor-low-1`, color after color: photos in the API
are not bound to a color, so their texts name it. Article covers, pictures in the articles and
photos of reviews use the same photos.

The command downloads the files over https into `apps/api/.demo-photos`, which git ignores, before
the first write into the database: without a network nothing changes. A few files go at once, each
with a time limit. A file is written under a temporary name and renamed, so a half file never counts
as a downloaded one. A failure names the file and stops the command; the next run downloads only
what is missing. The files then go the way of the administrator's pictures: upload link, `PUT`,
check, then the sizes in WebP.

The photos are not in git: they would make every clone heavy for a script that will be deleted, and
the list is enough to get them again. The price: if the set disappears or moves, the command fails.

## Passwords

`DEMO_PASSWORD` in the environment of the command, 6 to 128 characters: the password of the
administrator and the customer. It is needed only while one of the two does not exist. The reviewers
get random passwords that nobody sees.

## A second run

A record whose unique key already exists is skipped and never changed: the slug of a category,
product or article, the email of an account, the code of the promo code. After a complete run the
next one changes nothing.

A review is looked up by its account and product. A missing one is made together with its order,
whose `requestId` is fixed, so a run that stopped makes no second order.

The price of this rule: the script does not tell its records from the author's, and a record that a
stopped run left without photos stays so. Delete it in the admin panel, or empty the database, and
run the command again.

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

Only the requests for the photos. The command has no mail sender, no job queue and no Stripe client:
letters are not even rendered, whatever `.env` holds, and orders are paid in cash.
