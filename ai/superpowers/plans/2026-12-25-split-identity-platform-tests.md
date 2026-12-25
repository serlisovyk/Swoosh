# Split the long tests of identity, platform and forms (MY-940)

`apps/api/src` does not change. A moved test keeps its text and its checks.

## Files

Paths are under `apps/api/tests/integration`.

| Now                                 | After, by topic                                               |
| ----------------------------------- | ------------------------------------------------------------- |
| `identity/auth/email-change`        | `email-change-request`, `-confirmation`, `-concurrency`       |
| `identity/auth/email-confirmation`  | `email-confirmation-letter`, `-link`                          |
| `identity/auth/password-reset`      | `password-reset-request`, `password-reset`                    |
| `identity/account/account-deletion` | `account-deletion`, `account-deletion-concurrency`            |
| `forms/individual-orders/…`         | `individual-orders-sending`, `-management`                    |
| `platform/uploads/uploads`          | `uploads-finish`, `uploads-finish-concurrency`, `uploads-use` |

## Order of work

1. The guard in `jest.setup.ts`, with `tests/unit/jest.setup.spec.ts`; one line in
   `ai/rules/testing.md`.
2. Division, moves only: each new file keeps the preparation of the old one that it uses; the files
   leave `UNSPLIT_FILES`.
3. Preparation that several files need moves to `tests/support/utils`: session cookie and sign-up
   (`account`), captcha headers (`captcha`), queued letters (`jobs`), one-time tokens (`tokens`),
   uploads through GraphQL (`uploads`), what the forms share (`forms`), the refused answer
   (`answers`). A test keeps its text through a small local function; only the name of a shared
   constant or helper may differ.
4. `test.each` and removals, only where they read better or repeat exactly; each in its own commit.

## Check

- `jest.setup.spec.ts` fails without the guard; a spec without `acceptCaptcha` fails with its text.
- The names and bodies of all moved tests are compared with `main` by a script.
- The number of tests and the time of the groups, before and after.
- `pnpm verify`; the integration files of these groups on a database of the task.
