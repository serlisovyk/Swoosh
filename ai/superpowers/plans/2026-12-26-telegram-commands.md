# Commands of the Telegram Bot (MY-957)

Behavior: [spec](../specs/2026-12-26-telegram-design.md#commands).

## Files

- `modules/bot`: `bot.update.ts` (the commands, `nestjs-telegraf` decorators), `bot.service.ts` (the
  texts from the numbers), `bot.constants.ts`, `bot.utils.ts`.
- Counts, each in its own module: `UsersService.countCreatedSince`, `ReviewsService.countPending`,
  `IndividualOrdersService.countNew`, `OrderHistoryService.sumSince`. The orders repository is near
  the limit of lines, so its two conditions move to `orders.utils.ts`.
- `common/telegram`: `telegram-polling.service.ts` (menu, launch, retry, stop, errors), the list of
  the commands for the menu, `telegram.config.ts` with a middleware that lets only the chat of the
  owner through.
- `common/errors`: the global filter rethrows an error of a command, which the bot then logs.

## Order

1. The four counts, with integration tests.
2. The commands, with an integration test that feeds updates to the bot of the running app.
3. The launch and its retry, with a unit test on a stand-in of `callApi`.
4. Docs.

## Notes

- Global guards also run for a command: `@Public()` and `@SkipThrottle()`.
- `bot.launch()` resolves when polling ends. A stop before polling begins finds nothing to stop, so
  `onLaunch` refuses to go on. A stop while `deleteWebhook` runs, after `onLaunch`, is not caught:
  the exit of the process ends that polling.
- The process exits after the shutdown hooks (`useProcessExit`): in a container it is the first
  process, which its own signal does not end, so a request that still waits would hold it.
- Pending updates are not dropped.

## Check

All checks of `AGENTS.md`; by hand the API with an invented token and with no network.
