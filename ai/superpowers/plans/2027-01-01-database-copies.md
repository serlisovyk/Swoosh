# Plan: copies of the database and a check from outside (MY-952)

**Goal:** every night a copy of the database lies in the R2 bucket `swoosh-backups`, a failed copy
is told in Telegram, and a server that does not answer is told by a letter.

No spec: nothing changes for a visitor or a client of the API. Atrium has a Nest app with a queue
for this, because its panel shows and starts the copies. Here nobody starts them from the panel, so
a script and cron are enough.

## Files

- `deploy/backup.sh`, new: makes one copy and sends it.
- `deploy/ansible/server.yml`: copies the script to `/opt/swoosh` and runs it by cron at 02:17.
- `deploy/terraform/cloudflare.tf`: R2 deletes what is older than 30 days in `swoosh-backups`.
- `deploy/.env.example`: `BACKUP_ACCESS_KEY_ID` and `BACKUP_SECRET_ACCESS_KEY`, after the storage.
- `deploy/docker-compose.yml`: the two are emptied for the API. Compose gives it the whole `.env`,
  and a broken API must not be able to delete the copies.
- `deploy/README.md`: the copies, the way back, where messages come. `ai/rules/api.md`: the place of
  the two variables. `ai/map.md`, a decision record and its line in `ai/decisions/README.md`.

## The script

Nothing is installed on the server: `pg_dump` is in the container of PostgreSQL, `curl` is in Ubuntu
and signs requests to R2 itself (`--aws-sigv4`).

1. `pg_dump -Fc` into a temporary file, which is removed at the end in every case.
2. `PUT` to `swoosh-backups/<UTC date and time>.dump`. The endpoint is `S3_ENDPOINT`.
3. Any error ends the script with a code that is not 0 and sends one message by the bot of the shop:
   that the copy failed and at which step. A good copy sends nothing. Without the two Telegram
   variables the error is only in the log.

- It reads only the lines of `.env` it needs. The file can not be sourced: `EMAIL_FROM` has spaces.
- The keys and the token go to `curl` through its input, so `ps` and the log do not show them.
- cron writes the output to the system log: `journalctl -t backup`.
- The deploy of MY-951 runs the same script before the migrations.

## The way back

In the README, by steps: download the copy in the dashboard of Cloudflare, stop the API, create the
database anew, `pg_restore --exit-on-error`, start the API. The same commands without the first stop
try a copy in a PostgreSQL of its own, on a computer.

## Order of work

1. `docs:` this plan.
2. `feat:` the script, the variables, Compose.
3. `feat:` the cron job in the playbook.
4. `feat:` the rule of R2. `apply` only after the author has read `terraform plan`.
5. `docs:` the README, the map, the decision.

## Check

Tried before the plan: `curl` 8.5 of Ubuntu 24.04 uploads to the local storage and fails with a
wrong key; the development database came back from a copy with the same rows in all 32 tables, into
an empty database and in place of a full one.

On this computer, with local containers and a stand-in for Telegram: a good copy; a wrong key; a
stopped PostgreSQL; no Telegram variables; no temporary file left; no key in the output or in `ps`;
the API does not see the two variables.

On the server, by the author with commands from me: the playbook, one run by hand, the copy in R2,
that copy restored on the computer, a run with a wrong key and its message in Telegram, and in the
morning the copy made by cron.

UptimeRobot, by the author: an account and a check of `https://api.swoosh.serlisovyk.dev/health`,
with letters. Then the API is stopped and started, and both letters have come.

`pnpm verify`, `ansible-lint`, `terraform validate`.

## Known limits

- When cron does not run at all, nobody is told. Accepted by the author.
- Up to a day of data can be lost.
- The key may also delete copies: who takes over the server can delete them.
