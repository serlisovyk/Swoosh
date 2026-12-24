# Emails: design

MY-840. What the shop's letters are and how they leave.

## Sending

- `EmailService` has one method per letter, such as `sendWelcome`; all of them put the letter into
  the queue the same way. The operation succeeds as soon as the letter is there: the mail service
  being down or refusing it changes nothing for the operation.
- A method takes the optional transaction of `JobsService.add`: a rollback removes the letter.
- A letter that was not accepted is tried again for about 15 hours, with pauses that grow from a
  minute to an hour. After the last try it stays as a failed job and the log has the reason.
- Every try carries the id of the job as its idempotency key, so Resend sends the letter once. It
  keeps a key for 24 hours, longer than the tries last.

## Without an API key

Without `RESEND_API_KEY` the letter is written to `apps/api/.emails/` as `<job id>.html` and
`<job id>.txt`, and the log names the file: nothing leaves the computer. This is how development and
tests work. With the key the letter goes to its real recipient, also in development. Production does
not start without the key and the sender address.

## The letter

Every letter is in English and has the shop's name on top, HTML and a plain text version. What a
person typed is escaped. The log never holds a letter or an address.

**Welcome**: greets the customer by name, or without one when there is none, asks to confirm the
email, and links to the shop. When it leaves and where its button leads:
[email confirmation](2026-12-23-email-confirmation-design.md).

**Contact request**, to the manager: [contact requests](2026-12-23-contact-requests-design.md).

**Individual order**, to the manager: [individual orders](2026-12-23-individual-orders-design.md).
