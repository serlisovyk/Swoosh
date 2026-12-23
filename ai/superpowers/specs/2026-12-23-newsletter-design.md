# Newsletter form: design

MY-848. A visitor leaves an address for news. The shop only collects addresses: no letter is sent,
nothing is confirmed and nobody can unsubscribe. Without both, these addresses must not get a
mailing.

## Operations

| Operation                          | Who    | Answer                        |
| ---------------------------------- | ------ | ----------------------------- |
| `subscribeToNewsletter(input)`     | anyone | `true`                        |
| `newsletterSubscriptions(input)`   | admin  | `NewsletterSubscriptionsPage` |
| `deleteNewsletterSubscription(id)` | admin  | `true`                        |

A `NewsletterSubscription` has `id`, `email` and `createdAt`.

`subscribeToNewsletter` needs the captcha and takes 5 calls in 5 minutes from one address.

## The address

The rule of the email of an account: required, trimmed, at most 254 characters of printable ASCII
without the quote, kept in lower case. An address that is already there, in any case, gets the same
answer as a new one and changes nothing, its date included, so the form does not tell who is
subscribed.

## The list

Newest first, with pages; addresses of the same moment keep one order.

## Errors

- A missing, long or wrong address: `VALIDATION_FAILED` with the field.
- No address with this id: `NOT_FOUND`. An id that is not a UUID: `BAD_REQUEST`.
