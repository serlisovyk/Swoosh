# Apollo as the GraphQL driver

Date: 2026-12-22 · Status: accepted

## Context

`@nestjs/graphql` needs a driver. `@nestjs/apollo` accepts only Apollo Server 5, which was
deprecated on 2026-12-10 and reaches its end of life on 2027-06-10. Apollo Server 6 is out and needs
`graphql` 17.

## Decision

Apollo Server 5 with `graphql` 16, the author's choice. We move to Apollo Server 6 when
`@nestjs/apollo` supports it. If it does not before the end of life, the way out is GraphQL Yoga
with `@graphql-yoga/nestjs`.

Rejected:

- Yoga now: maintained and works with Nest 12, but the author prefers Apollo, the driver Nest
  documents first.
- Mercurius: needs Fastify instead of Express.

## Consequences

- Until the move there are no new features of Apollo, only its security fixes.
- The code that depends on the driver stays in `common/graphql` and in the function that formats an
  error, which keeps a change of the driver small.
