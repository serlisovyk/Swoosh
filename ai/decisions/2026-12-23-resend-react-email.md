# Resend sends the letters, React Email lays them out

Date: 2026-12-23 · Status: accepted

## Context

The shop writes to customers about their account and orders. The mail service being down must not
break an operation, and development should not write to real people.

## Decision

`resend` sends, templates are TSX with `react-email`, and every letter leaves as a background job.
It is rendered before the job is added. There is one way of sending, the same in development, where
accounts are made with the test addresses of Resend.

Rejected:

- SMTP with a local mail catcher: a container and a second way of sending only for development.
- A letter written to a file without a key, as it was before the shop had a domain: also a second
  way, which production never runs.
- Every letter of development to one own address: again a branch only for development.
- Rendering inside the job: it needs a list of templates and a class for the data of each, and two
  tries could differ, which Resend refuses for one idempotency key.

## Consequences

- The API does not start without a key and a sender.
- Nothing in the code stops a letter to a real person from a computer of a developer: who types a
  real address there writes to it.
- The job holds the address and the whole letter, in `pgboss.job`, until pg-boss deletes it, 7 days
  after it ends by default. A letter with a secret link keeps that link there.
- A letter has 20 retries over about 15 hours. Resend keeps an idempotency key for 24 hours; a job
  delayed past that, after a try that Resend accepted, would be sent twice.
- After the last retry the letter is not sent and stays as a failed job.
- The options of a queue are set when it is created: a later change of the retries needs
  `updateQueue` or a new queue.
