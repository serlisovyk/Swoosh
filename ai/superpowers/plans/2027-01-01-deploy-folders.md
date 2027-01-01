# Plan: the folders of `deploy` (MY-1075)

There is no spec: the files move, and the one new behavior, a message about the certificate, is
described here.

## Files

```text
deploy/
  server/       docker-compose.yml, .env.example, nginx/, scripts/
  dev/          docker-compose.dev.yml, seaweedfs.dev.json
  ansible/      as it is
  terraform/    .env.terraform.example
    cloudflare/ the .tf files and the lock file
  known_hosts
  README.md
```

`.env.production` and `.env.terraform` are not in git. They move on the computer of the author, next
to their examples.

What names the old paths follows: `db:up` and `db:down` in `apps/api/package.json`,
`deploy/ansible/tasks/app.yml`, `AGENTS.md`, the map, the README of the API, the decisions.

## Changes

- `docker-compose.dev.yml`: what the two databases share is written once, in `x-postgres`, as
  `x-service` in the file of the server.
- `scripts/common.sh`, new: `setting` and the message to the chat, both taken out of `backup.sh`.
- `renew-certificate.sh`: when certbot or the reload of nginx fails, the bot of the shop writes to
  its chat and the script ends with an error. A good run sends nothing. When the message can not be
  sent, this goes to the log, as with a copy of the database.
- `deploy/README.md`: the sections and headings of the other READMEs, a diagram, the tree of the
  folders in place of the three tables of files. No instruction is lost.

## Choices

- `server/` is what lies in `/opt/swoosh`, where no path changes.
- `cloudflare/` under `terraform/`: Terraform writes `.terraform/` and the lock file next to the
  code, so the code has a folder of its own and the keys stay out of it. `TF_DATA_DIR` would move
  only one of the two.
- `known_hosts` stays: GitHub Actions reads it, the server does not.
- The values for development stay in the Compose file. Compose would fill variables from an `.env`
  next to it, which everyone would then have to create before the first `db:up`.

## Order of work

1. `docs:` this plan.
2. `refactor:` the files of the server; those for development; those of Terraform: a commit each.
3. `refactor:` `x-postgres`.
4. `refactor:` `common.sh`, then `feat:` the message about the certificate.
5. `docs:` the README, the map, the decisions.

## Check

- `docker compose config` of both files before and after: only the paths differ.
- `pnpm db:up`: the data of development is still there; then the integration tests.
- `backup.sh` and `renew-certificate.sh` with stand-ins for `docker` and `curl`: a good run, a
  failure of each step, a failure without Telegram.
- `ansible-lint`, `terraform fmt -check`, `terraform validate`, `pnpm verify`.
- By the author: the playbook changes only the scripts on the server, `terraform plan` says "No
  changes".
