# GraphQL API: requests and errors

MY-828. What a client of `/graphql` gets.

## Requests

- `POST` with a JSON body. The driver refuses a form, `multipart`, plain text or a missing content
  type with `400`, and a `GET` query without the header `apollo-require-preflight`: a page of a
  foreign origin cannot send a request without a preflight one. A `GET` mutation gets `405`.
- CORS is the one of the app: the storefront and the admin panel.
- One operation per request, no batches. The body is at most 100 kB; above it the answer is `413`
  and not a GraphQL one.
- A query has at most 1000 tokens. Its depth and cost are not limited.
- The sandbox (GraphiQL at `GET /graphql`) and introspection work outside production only.

## Errors

```json
{
  "errors": [
    {
      "message": "Validation failed",
      "path": ["rename"],
      "extensions": {
        "code": "VALIDATION_FAILED",
        "fields": { "name": "TOO_LONG", "items.0.size": "INVALID" }
      }
    }
  ]
}
```

A client reads `code` and `fields`; `message` is for a developer. `fields` comes only with
`VALIDATION_FAILED`: the path of each wrong field and one code.

| `code`              | When                                                         |
| ------------------- | ------------------------------------------------------------ |
| `VALIDATION_FAILED` | A value breaks a rule of its input class                     |
| `BAD_REQUEST`       | The request does not fit the schema, or another client error |
| `UNAUTHORIZED`      | A Nest exception with status 401                             |
| `FORBIDDEN`         | Status 403                                                   |
| `NOT_FOUND`         | Status 404                                                   |
| `CONFLICT`          | Status 409                                                   |
| `TOO_MANY_REQUESTS` | Status 429                                                   |
| `INTERNAL`          | Anything else                                                |

- Field codes: `REQUIRED`, `TOO_SHORT`, `TOO_LONG`, `INVALID`, and `TAKEN` for a value that another
  record holds. New ones arrive with their feature.
- A request refused by the schema, such as one with an unknown or a missing field, has no `fields`;
  the message names the field. No message suggests a name ("Did you mean").
- `INTERNAL` has the message `Internal server error` and nothing else, in every environment. The
  exception and its stack go to the Nest logger, once. Client errors are not logged.
- A refused or broken request has the status `400`; an error of a resolver has `200`.

Both lists of codes live in `@swoosh/shared`.
