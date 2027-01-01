# A script on the server copies the database to R2 every night

Date: 2027-01-01 · Status: accepted

## Context

The host makes no backups, so a lost server would take the database with it. The copies have to lie
elsewhere, and somebody has to hear when they stop.

## Decision

Cron runs `deploy/server/scripts/backup.sh` on the server: `pg_dump` from the container of
PostgreSQL, then `curl`, which signs the request to R2 itself. Nothing is installed for it.

- The API does not get the key of the copies: Compose empties it, although both are in one `.env`. A
  broken API can not delete them.
- `curl` reads the keys from its input: every process on the server can see its arguments.
- A failed copy is told by the bot of the shop, a server that is down by UptimeRobot with a letter.

Rejected:

- A separate app with a queue, as in Atrium: there the panel shows and starts the copies.
- A job of the API: it stops with the API and would need `pg_dump` and the key in its image.
- Healthchecks.io, which tells about a copy that did not come: one more account for a rare case.

## Consequences

- If cron does not run at all, nobody is told. Up to a day of data can be lost.
- The key may also delete: whoever takes over the server can delete the copies.
- The pictures are not copied, they are only in their buckets.
