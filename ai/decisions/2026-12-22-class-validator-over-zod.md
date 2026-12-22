# class-validator instead of zod

Date: 2026-12-22 · Status: accepted, not built (MY-828)

## Context

Input has to be checked in the API. With zod, schemas would live in `shared` and serve both the API
and the forms. The API describes its inputs as classes for GraphQL anyway.

## Decision

Inputs are classes checked by class-validator and class-transformer, the pair Nest supports out of
the box. zod is not used in any package. `shared` holds only the plain limits and patterns, which
the API and the forms both read.

Rejected:

- zod: a second description of every input next to its GraphQL class.

## Consequences

- One class is the GraphQL type and the validation.
- Forms check simple rules themselves; the rest comes back from the API by field.
- class-transformer is barely developed any more. It is accepted because it is the standard pair for
  Nest.
