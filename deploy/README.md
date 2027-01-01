# Deploy

How the API runs on a server: nginx, the API and PostgreSQL in Docker Compose on one machine, set up
by [Ansible](#server-from-scratch). The settings of Cloudflare are here too, see
[Terraform](#terraform).

| File                          | What it is                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| `docker-compose.yml`          | nginx, the API, PostgreSQL, and certbot when called                                          |
| `nginx/default.conf.template` | HTTPS and the way to the API; the domain is filled in                                        |
| `backup.sh`                   | Sends a copy of the database to R2, see [Copies of the database](#copies-of-the-database)    |
| `.env.example`                | Describes the settings of the server and of a trial; the real values stay out of git         |
| `.env.terraform.example`      | Describes the keys of Terraform; the real values stay out of git                             |
| `docker-compose.dev.yml`      | Only for development: the databases and the file storage                                     |
| `ansible/`                    | Turns a bare Ubuntu into the server                                                          |
| `seaweedfs.dev.json`          | Only for development: the access keys of SeaweedFS, the local S3 storage, and what is public |

Only nginx has open ports, 80 and 443. The API and the database are reached inside the Docker
network alone.

## Settings

Create `.env.production` next to `.env.example`, which describes every variable. The playbook copies
it to the server as `.env`. A value with `$` or `#` goes in single quotes, or Compose changes it.

`PORT`, `TRUST_PROXY` and `DATABASE_URL` are set in `docker-compose.yml`.

## Try it on your computer

Ports 80 and 443 must be free. Build the image in the root of the repository:

```bash
docker build -f apps/api/Dockerfile -t swoosh-api .
```

Create `.env` with these values: Compose reads it here, and `.env.production` keeps the real ones.
The keys of outside services are made up: the API starts, but letters, payments and files do not
work.

```dotenv
API_IMAGE=swoosh-api
API_DOMAIN=localhost
POSTGRES_PASSWORD=swoosh

WEB_URL=http://localhost:3100
ADMIN_URL=http://localhost:5200

LOG_LEVEL=log

TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA

MANAGER_EMAIL=manager@example.com

S3_ENDPOINT=http://127.0.0.1:8334
S3_REGION=us-east-1
S3_BUCKET=swoosh
S3_PRIVATE_BUCKET=swoosh-private
S3_ACCESS_KEY_ID=swoosh
S3_SECRET_ACCESS_KEY=swoosh-secret
S3_PUBLIC_URL=http://127.0.0.1:8334/swoosh

RESEND_API_KEY=made-up
EMAIL_FROM=shop@example.com

STRIPE_SECRET_KEY=sk_test_made_up
STRIPE_WEBHOOK_SECRET=whsec_made_up
```

The rest is run in `deploy/`.

nginx does not start without a certificate, so make one for `localhost`, once:

```bash
docker compose run --rm --entrypoint sh certbot -c "mkdir -p /etc/letsencrypt/live/localhost && cd /etc/letsencrypt/live/localhost && openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj /CN=localhost -addext subjectAltName=DNS:localhost -keyout privkey.pem -out fullchain.pem"
```

Start everything and create the tables:

```bash
docker compose up -d --wait
docker compose run --rm api node node_modules/drizzle-kit/bin.js migrate
```

Open `https://localhost`: the API answers with its version. The browser warns about the certificate,
because nobody but you signed it.

## Server from scratch

`ansible/server.yml` turns a bare Ubuntu 24.04 into the server: the user `swoosh`, SSH by key only,
the firewall, security updates with a reboot at night, Docker, the files of this folder in
`/opt/swoosh` and the nightly renewal of the certificate. What it sets is changed there, not on the
server: the next run takes a change by hand back.

### Once on your computer

Ansible does not run on Windows, so this is done in WSL, in Ubuntu 24.04. Its Python is too old for
Ansible 15:

```bash
sudo apt install pipx
pipx ensurepath
pipx install --include-deps 'ansible==14.*'
pipx inject --include-apps ansible ansible-lint
```

Copy the SSH key from Windows into WSL: on the disk of Windows every file is open to all, and `ssh`
refuses such a key.

```bash
mkdir -p ~/.ssh
install -m 600 /mnt/c/Users/<you>/.ssh/id_ed25519* ~/.ssh/
```

Then open the terminal again.

### The server

1. Rent it with Ubuntu 24.04 and your public key for `root`, and lead `API_DOMAIN` to its address in
   `terraform/cloudflare.tf`.
2. Fill `.env.production`, see [Settings](#settings), with `API_IMAGE=swoosh-api:1`.
3. Run the playbook in WSL, in `deploy/ansible/`. The first two commands keep the passphrase of the
   key, or Ansible can not use it:

   ```bash
   eval "$(ssh-agent)"
   ssh-add
   ansible-playbook -i inventory.yml server.yml -e first_user=root
   ```

   The first run logs in as `root` and closes that way in. Every later one is the same command
   without `-e first_user=root`. A second run changes nothing: `changed=0`. When the first run
   fails, repeat it with the flag until it passes. Only a run with the flag updates the whole system
   and reboots the server; after that the updates at night are enough.

   A reinstalled server has a new key of its own, and SSH refuses it until the old one is forgotten:
   `ssh-keygen -R <API_DOMAIN>`.

4. Send the image, also in WSL, in the root of the repository. `docker.exe` is Docker Desktop of
   Windows; when it is integrated into WSL, `docker` does the same:

   ```bash
   docker.exe build -f apps/api/Dockerfile -t swoosh-api:1 .
   docker.exe save swoosh-api:1 | gzip | ssh swoosh@<API_DOMAIN> docker load
   ```

### The first start

On the server: `ssh swoosh@<API_DOMAIN>`, then `cd /opt/swoosh`.

1. Take the certificate before nginx starts, while port 80 is free:

   ```bash
   docker compose run --rm -p 80:80 certbot certonly --standalone -d <API_DOMAIN>
   ```

   It asks for an email, which may stay empty, and for a yes to the terms. The certificate lasts 90
   days. Cron renews it every night through the running nginx; `journalctl -t certbot` shows how
   that went.

2. Create the tables and start everything:

   ```bash
   docker compose run --rm api node node_modules/drizzle-kit/bin.js migrate
   docker compose up -d --wait
   ```

   `https://<API_DOMAIN>/health` answers 200.

3. Create the first administrator. The password is asked for, so it stays out of the history:

   ```bash
   read -rsp 'Password: ' ADMIN_PASSWORD && export ADMIN_PASSWORD
   docker compose run --rm -e ADMIN_EMAIL=<email> -e ADMIN_PASSWORD api node dist/scripts/create-admin.js
   unset ADMIN_PASSWORD
   ```

## Everyday commands

```bash
docker compose ps            # what runs and whether it is healthy
docker compose logs -f api   # the log of the API
docker compose up -d --wait  # apply changed settings, after a run of the playbook
docker compose down          # stop everything, the data stays
```

After a change of the nginx file, run the playbook, then
`docker compose up -d --force-recreate nginx`.

To update the API, send the new image with its own tag, write the tag into `API_IMAGE` of
`.env.production` on your computer and run the playbook. Then, on the server, apply the migrations
and start it:

```bash
docker compose run --rm api node node_modules/drizzle-kit/bin.js migrate
docker compose up -d --wait
```

To go back, write the earlier tag, run the playbook and then only the second command. The database
does not go back with it: a migration that was applied stays.

> **Never run `docker compose down -v` on the server.** `-v` deletes the volumes: the whole database
> and the certificates.

## Copies of the database

Every night at 02:17 cron runs `backup.sh` on the server. It sends a dump of the database to the R2
bucket `swoosh-backups`, named by the date and time in UTC. R2 deletes a copy after 30 days.

When a copy fails, the bot of the shop writes to its chat; a good copy sends nothing. A server that
does not answer can not write, so [UptimeRobot](https://uptimerobot.com) opens
`https://<API_DOMAIN>/health` from outside and sends a letter when it fails and when it is back. It
is set up by hand, in its dashboard.

On the server, in `/opt/swoosh`:

```bash
./backup.sh           # a copy now, for example before a risky change
journalctl -t backup  # what the copies of the nights wrote
```

### Try a copy

A copy that was never restored may not be one. Download the newest from the dashboard of Cloudflare,
R2, `swoosh-backups`, and restore it on your computer, in WSL, into a PostgreSQL of its own:

```bash
docker.exe run -d --rm --name swoosh-copy -e POSTGRES_USER=swoosh -e POSTGRES_PASSWORD=swoosh postgres:18-alpine
docker.exe exec swoosh-copy sh -c 'until pg_isready -h 127.0.0.1 -U swoosh; do sleep 1; done'
docker.exe exec -i swoosh-copy pg_restore -U swoosh -d swoosh --exit-on-error < <copy>.dump
docker.exe exec swoosh-copy psql -U swoosh -c 'select count(*) from users'
docker.exe stop swoosh-copy
```

### Bring a copy back

This replaces the whole database of the server: what was written after the copy is lost. First
[try the same file](#try-a-copy), then send it from WSL:

```bash
scp <copy>.dump swoosh@<API_DOMAIN>:/opt/swoosh/copy.dump
```

On the server, in `/opt/swoosh`, stop the API and keep what is there now, if the database still
answers:

```bash
docker compose stop api
./backup.sh
```

Then replace the database. Every command waits for the success of the one before it, so the API does
not start on a broken database:

```bash
docker compose exec -T postgres dropdb -U swoosh --force --if-exists swoosh &&
docker compose exec -T postgres createdb -U swoosh swoosh &&
docker compose exec -T postgres pg_restore -U swoosh -d swoosh --exit-on-error < copy.dump &&
docker compose run --rm api node node_modules/drizzle-kit/bin.js migrate &&
docker compose up -d --wait &&
rm copy.dump
```

The migrations are for a copy that is older than the API. On a new server, take the certificate as
in [The first start](#the-first-start), run `docker compose up -d --wait postgres` and go on with
the last block. The pictures are not in the copy: they stay in their own buckets.

## Terraform

`terraform/` describes what the shop has in Cloudflare: the R2 buckets with their CORS and lifecycle
rules, the Turnstile widget and the DNS records. The server is not there: its host has no provider
for Terraform.

| File            | What it is                                                           |
| --------------- | -------------------------------------------------------------------- |
| `cloudflare.tf` | The buckets, the widget and the records                              |
| `variables.tf`  | The ids of the account and the zone                                  |
| `backend.tf`    | Where the state lies: the R2 bucket `swoosh-terraform`, made by hand |
| `versions.tf`   | The versions of Terraform and of the Cloudflare provider             |

Install Terraform 1.17 and create `.env.terraform` next to `.env.terraform.example`, apart from the
settings of the server: these keys rule the DNS and the buckets, and the server must not have them.
Then, in Bash, in `deploy/terraform/`:

```bash
set -a; . <(tr -d '\r' < ../.env.terraform); set +a   # the keys, for this terminal only
terraform init                                        # once, and after a change of the versions
terraform plan                                        # what would change; changes nothing
terraform apply                                       # shows the plan again and asks before it changes anything
```

Read the whole plan before you answer `yes`. `-` removes and `-/+` removes and creates again:
without the records of Resend, for example, letters are not accepted. The buckets, the address of
the files and the widget are guarded: Terraform refuses to remove them while their block is in the
code.

> **The state holds secrets.** Never copy `terraform.tfstate` or a saved plan into git or a chat.
