# GraphQL with the schema built from Nest classes

Date: 2026-12-22 · Status: accepted, not built (MY-828)

## Context

The API has two clients that need different data about the same products: a storefront with a
catalog, filters and reviews, and an admin panel. The first Swoosh had a REST API whose types were
copied by hand into the front end.

## Decision

The API is GraphQL. The schema is generated from Nest classes (code first), and the types of both
front ends are generated from the schema.

Rejected:

- REST: works, but each client gets the same fixed answers, and it is what the author's other
  projects already show.
- A schema written by hand next to the classes: two descriptions of one thing.

## Consequences

- One class describes an input for the schema and its validation.
- A changed field breaks the type check of a front end that still uses it.
- Related data can cause one query per row, so relations are loaded in batches.
- Plain HTTP stays where GraphQL does not fit, such as payment webhooks.
