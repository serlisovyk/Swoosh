# API: jobs and messages

For `apps/api`: background jobs, emails and Telegram. Everything else is in [api.md](api.md).

## Background jobs

- Work that calls a slow or unreliable service, such as an email or a photo, is a job: the request
  only puts it into the queue with `jobsService.add(name, data)`.
- A job that belongs to a change of data is added inside the same transaction, passed as the third
  argument: a rollback removes the job too. Many jobs of one name go in with one query, by
  `addMany`.
- A feature registers its handler from its own module with `jobsService.register`, in a constructor:
  the queue starts when all modules exist. The name is a constant of the feature.
- The data is a class checked by class-validator when the job runs. It holds ids, not copies of
  records, and no password or token: the queue stores it as it is.
- A letter with a secret link is the accepted exception: the queue keeps the letter, and so the
  token, for up to 7 days. Such a link is dead long before, as the one that resets a password is
  after an hour. The link of an order stays alive and is accepted too.
- A handler may run twice for one job, so the second run must do no harm. The id of the job, its
  second argument, stays the same for every try.
- A job has 3 attempts; `retry` of its definition changes that.
- `cron` makes a job run on a schedule, in UTC and once for all servers. It has no `data`; a job
  without `cron` always names its class. A schedule that leaves the code is removed at the next
  start.

## Emails

- A letter is a method of `EmailService`, such as `sendWelcome`: callers give data, never JSX. Its
  subject is in `email.constants.ts`, its types in `email.types.ts`.
- Its folder `templates/<name>/` holds only `<name>.template.tsx`, `<name>.styles.ts` and
  `index.tsx`; `templates/layout/` is shared by all. A blank line separates the groups of a
  template's markup.
- The job of a letter is the exception to «ids, not copies»: it holds the rendered letter, so that
  every try sends the same one.

## Telegram

- A message about an event is a method of `TelegramService`, such as `sendRegistration`: callers
  give data, never text. Its text is in English and built in `common/telegram`; a fixed one is in
  `telegram.constants.ts`.
- A message names no person: no name, email, phone or address. It holds no text of a visitor.
- A method that the test shop reaches has its twin in `MutedTelegramService` of `scripts/test-data`.
- The job of a message holds its text, as the job of a letter holds the letter.
- A command is a method of `BotUpdate` in `modules/bot` with `@Command()` and `@Public()`, which
  returns the text of the answer. It goes into `TELEGRAM_COMMANDS` of `common/telegram`, the menu
  and the list of `/help`. It only reads: only the chat of the owner reaches it, but the global
  guards know no user there.
