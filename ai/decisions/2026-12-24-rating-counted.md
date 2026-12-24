# The rating of a product is counted, not stored

Date: 2026-12-24 · Status: accepted

## Context

A product shows the average of its published reviews, and the catalog is sorted by it. A review
starts and stops counting when it is published, changed, rejected or deleted, also by a removed
account in the database.

## Decision

The rating is counted from `reviews` at every request. `products` reads that table itself, since
`reviews` already depends on `products`; it never writes it. No index was added for the rating: the
queries were measured on a few thousand products and a hundred thousand reviews and were fast
enough.

Rejected:

- A count and a sum stored with the product: a migration, writes of reviews that lock products, and
  numbers that stay wrong after a removal in the database.
- A field resolver of `reviews`: one query per product without a batching library, and the sort has
  to be in the SQL of the catalog anyway.

## Consequences

- There is nothing to keep in step.
- The sort by rating reads every published review. When it gets slow, storing is decided anew.
