# Plan: demo products in the shop on the server (MY-1092)

Status: approved by the author, 2027-01-02. Spec: `../specs/2027-01-02-fill-the-shop-design.md`.

## Choices

- **The command runs on the server, in a container of the API image.** The image already holds the
  script, and the container has the database and the keys of R2. From another computer the database
  can not be reached: it has no open port.
- **One variable, not two.** The email both names the administrator and says that a remote shop is
  meant. Nobody has it in `.env` by accident, and a separate flag would always come with it.
- **The guard stays** for a run without the variable and for the data of the browser tests.
- **The script is not rewritten** for its last use: it is deleted after the shop is checked.

## Files

In `apps/api`:

- `src/scripts/demo-data/create-demo-data.ts`: reads the variable, skips `findRefusal` when it is
  set, checks the administrator before the photos are downloaded, passes the email to the data.
- `src/scripts/demo-data/demo-admin.utils.ts`, new: finds the account by its email, throws when
  there is none or its role is not `ADMIN`.
- `tests/integration/scripts/demo-admin.integration.spec.ts`, new.
- `README.md`: the variable.

`deploy/README.md`: how to fill the shop once. `README.md`: the sentence about the empty catalog
goes.

`seedAccounts` does not change: it takes an account that exists by its email, so the administrator
is found and not created.

## Order, test first

1. `demo-admin.utils.ts`. Tests: an unknown email and a customer are refused; with an administrator
   the seed creates no `demo-admin` and leaves the account as it was.
2. `create-demo-data.ts`.
3. The docs.

## Check

- The commands of `AGENTS.md`, `pnpm test:integration` included.
- The image, on a local database and storage: the full run, a second run that adds nothing, a run
  without the variable and with a wrong email, after which there is no record. The numbers are
  compared with the spec, and there is no `demo-admin`: this is what covers the command itself.
- The peak of memory of that run, by `docker stats`. The server has 2 GB for everything: above 700
  MB the photos are made on this computer instead, and the plan comes back to the author.

## On the server

Each step waits for the author's yes: the merge, the push, the run.

1. The push of `main` deploys the API. It also publishes what was merged before it.
2. `./scripts/backup.sh`.
3. The command, by the author, in `/opt/swoosh`; the password is asked for, not typed in the line.
4. The storefront and the admin panel in the browser, against the table of the spec; the address of
   a photo is the public one of R2.
