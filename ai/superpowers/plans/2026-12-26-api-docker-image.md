# API Docker Image Plan

**Goal:** the API runs from one image on any computer with Docker, with its migrations and the
command of the first administrator inside. Linear: MY-946.

It follows the image of `apps/backup` in Atrium: the same steps and the same `pnpm deploy`.

## Files

- `apps/api/Dockerfile`, new, on `node:24-alpine`. One step installs and builds `@swoosh/shared` and
  the API with the pnpm of `package.json`; the last one takes only `dist`, `drizzle`,
  `drizzle.config.ts`, `package.json` and the production packages. It runs as `node`, sets
  `NODE_ENV=production` and starts Node itself, so Node gets the signal to stop.
- `.dockerignore`, new: `.git`, `.env*`, `node_modules`, build results, the other apps and `ai`.
- `apps/api/package.json`, `pnpm-lock.yaml`: `drizzle-kit` moves to `dependencies`.
- `apps/api/README.md`: how to build the image, start it, migrate and create the administrator.
- `ai/map.md`; the row "API image" in the stack of `AGENTS.md`.

## Migrations: the choice

|                | `drizzle-kit` in the image           | A script on the migrator of Drizzle |
| -------------- | ------------------------------------ | ----------------------------------- |
| New code       | none: a line moves, a file is copied | a command, its build and its test   |
| Way to migrate | the same as in development           | a second one                        |
| Size           | about 8 MB of 250 MB                 | nothing                             |
| Cost           | a development tool in production     | code to keep                        |

Proposed: `drizzle-kit` in the image. Tried on a probe image: both ways write the same table, so one
can replace the other later. `drizzle-kit` migrates an empty database, does nothing on a migrated
one, and ends with code 1 without a database and on a broken migration, which it rolls back. A
deployment can stop on that code.

## Order of work

1. `build:` `drizzle-kit` to `dependencies`, the `Dockerfile`, `.dockerignore`.
2. `docs:` the README, the map, the stack.

No code of the API changes, so there is no new test. The image is not built in CI here: MY-951 does
that when it has a place to send it to.

## Check by hand

On a database and a storage started for the check, on free ports:

- the migrations on an empty database, twice; `admin:create`; a login; a photo of a product that
  gets its sizes;
- `GET /health`: 200, and 503 with the database stopped;
- `docker stop` ends the container with code 0, before its time limit;
- the user is not root; no `.env` and no secret in the image or its history;
- the build for `linux/arm64`: `argon2` and `sharp` load.

`pnpm audit --prod`, which now sees `drizzle-kit`, and `pnpm verify`.
