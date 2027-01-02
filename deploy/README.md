# Deploy

🚢 Everything that puts Swoosh Store online, apart from the code of the apps.

The API, its database and nginx run in Docker Compose on one server, which Ansible sets up. A push
of `main` brings a new version of the API there. Terraform describes the buckets, the captcha and
the DNS in Cloudflare. The storefront and the admin panel are not here: Vercel publishes them.

![How the shop is deployed: visitors reach Vercel and, through nginx, the API with PostgreSQL on one server; a push goes through GitHub Actions to deploy.sh; backup.sh sends a copy of the database to R2 every night, and a Telegram bot tells when that fails](../assets/deploy.png)

Only nginx has open ports, 80 and 443. The API and the database are reached inside the Docker
network alone.

## ✨ Features

- HTTPS with a certificate that renews itself
- A deploy of the API after every push of `main`, with a way back when the new version fails
- A copy of the database every night and before every deploy, kept for 30 days
- A message of the Telegram bot of the shop when a copy or the renewal of the certificate fails
- A server that one playbook builds from a bare Ubuntu
- A trial of the same Compose file on your computer

## 🧰 Tech Stack

- Docker Compose, nginx, certbot, PostgreSQL 18
- Ansible, Ubuntu 24.04, cron
- Terraform, Cloudflare R2, Turnstile and DNS
- GitHub Actions, GitHub Packages
- SeaweedFS, the S3 storage of development

## 📁 Project Structure

```text
server/                       what lies on the server, in /opt/swoosh
  docker-compose.yml          nginx, the API, PostgreSQL, and certbot when called
  .env.example                the settings of the server and of a trial, described
  nginx/
    default.conf.template     HTTPS and the way to the API; the domain is filled in
  scripts/
    deploy.sh                 brings one version of the API to the server
    backup.sh                 sends a copy of the database to R2
    renew-certificate.sh      renews the certificate and lets nginx read the new one
    common.sh                 shared by backup.sh and renew-certificate.sh: a setting, a message
dev/                          only for development, started by `pnpm db:up`
  docker-compose.dev.yml      two databases and the file storage
  seaweedfs.dev.json          the access keys of the storage and what is public
ansible/                      turns a bare Ubuntu into the server
  inventory.yml               the address of the server and the user that logs in
  group_vars/all.yml          that user and the folder of the app; Ansible finds it by this name
  server.yml                  the playbook: which files of tasks/ run, and in what order
  tasks/                      the work itself, one file per topic
terraform/
  .env.terraform.example      the keys of Terraform, described
  cloudflare/
    r2.tf                     the buckets, their rules and the address of the files
    turnstile.tf              the widget of the captcha
    dns.tf                    the DNS records
    locals.tf                 the domains that the files above share
    variables.tf              the ids of the account and the zone
    backend.tf                where the state lies
    versions.tf               the versions of Terraform and of the Cloudflare provider
known_hosts                   the public key of the server, by which GitHub knows it
```

## ⚙️ Environment Variables

| File                       | Who reads it                                       |
| -------------------------- | -------------------------------------------------- |
| `server/.env.production`   | The server: the playbook copies it there as `.env` |
| `server/.env`              | A trial on your computer                           |
| `terraform/.env.terraform` | Terraform, on your computer alone                  |

Create them next to their examples, which describe every variable; git ignores the real ones. In the
two files of `server/` a value with `$` or `#` goes in single quotes, or Compose changes it. `PORT`,
`TRUST_PROXY` and `DATABASE_URL` are set in `docker-compose.yml`.

## 🐳 Try It on Your Computer

Ports 80 and 443 must be free. Build the image in the root of the repository:

```bash
docker build -f apps/api/Dockerfile -t swoosh-api .
```

Create `server/.env` with these values. The keys of outside services are made up: the API starts,
but letters, payments and files do not work.

```dotenv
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

The rest is run in `deploy/server/`.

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

## 🌱 Server from Scratch

`ansible/server.yml` turns a bare Ubuntu 24.04 into the server: the user `swoosh`, SSH by key only,
the firewall, security updates with a reboot at night, Docker, the files of `server/` in
`/opt/swoosh`, and two nightly jobs of cron, for the copy of the database and for the certificate.
What it sets is changed there, not on the server: the next run takes a change by hand back.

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

GitHub gets a key of its own, without a passphrase, because nobody is there to type it. The playbook
lets it run `deploy.sh` and nothing else:

```bash
ssh-keygen -t ed25519 -N '' -C swoosh-deploy -f ~/.ssh/swoosh_deploy
```

Put the whole text of `~/.ssh/swoosh_deploy` into the secrets of the repository on GitHub, Settings,
Secrets and variables, Actions, as `DEPLOY_SSH_KEY`, and delete that file. `swoosh_deploy.pub` stays
for the playbook.

Then open the terminal again.

### The server

1. Rent it with Ubuntu 24.04 and your public key for `root`, and lead `API_DOMAIN` to its address in
   `terraform/cloudflare/dns.tf`.
2. Fill `server/.env.production`, described in `server/.env.example`.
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

4. Write down the public key of the server, in `deploy/`, then commit and push it. GitHub deploys to
   no server with another key:

   ```bash
   ssh-keyscan -t ed25519 <API_DOMAIN> > known_hosts
   ```

`server/scripts/deploy.sh` and `.github/workflows/ci.yml` hold the name of the image and the address
of this shop. Another shop puts its own there.

### The first start

On the server: `ssh swoosh@<API_DOMAIN>`, then `cd /opt/swoosh`.

1. Take the certificate before nginx starts, while port 80 is free:

   ```bash
   docker compose run --rm -p 80:80 certbot certonly --standalone -d <API_DOMAIN>
   ```

   It asks for an email, which may stay empty, and for a yes to the terms. The certificate lasts 90
   days. Cron runs `renew-certificate.sh` every night, and certbot gets a new one in time through
   the running nginx. When that fails, the bot of the shop writes to its chat;
   `journalctl -t certbot` shows the reason.

2. Start the database, bring the API with its tables and start nginx. `<commit>` is the full number
   of the last commit that GitHub built an image for. When the image can not be pulled, see
   [Deploy of the API](#-deploy-of-the-api):

   ```bash
   docker compose up -d --wait postgres
   ./scripts/deploy.sh <commit>
   docker compose up -d --wait
   ```

   `https://<API_DOMAIN>/health` answers 200.

3. Create the first administrator. The password is asked for, so it stays out of the history:

   ```bash
   read -rsp 'Password: ' ADMIN_PASSWORD && export ADMIN_PASSWORD
   docker compose run --rm -e ADMIN_EMAIL=<email> -e ADMIN_PASSWORD api node dist/scripts/create-admin.js
   unset ADMIN_PASSWORD
   ```

### Demo products

An empty shop is filled once with the [demo data](../apps/api/README.md#-demo-data), on the server,
in `/opt/swoosh`. First make a copy of the database, and go on only when it says that the copy is in
R2:

```bash
./scripts/backup.sh
```

`<email>` is that of the administrator. The password is for `demo-customer@example.com`, from 6 to
128 characters:

```bash
read -rsp 'Password: ' DEMO_PASSWORD && export DEMO_PASSWORD
docker compose run --rm -e DEMO_ADMIN_EMAIL=<email> -e DEMO_PASSWORD api node dist/scripts/demo-data/create-demo-data.js
unset DEMO_PASSWORD
```

The storefront shows the products a few minutes later. When the command stops halfway, delete in the
admin panel the product or the article that was left without its photos, and run it again: it
creates what is missing. To undo it, [bring the copy back](#bring-a-copy-back); the photos stay in
the buckets.

## 🚀 Everyday Commands

On the server, in `/opt/swoosh`:

```bash
docker compose ps            # what runs and whether it is healthy
docker compose logs -f api   # the log of the API
docker compose up -d --wait  # apply changed settings, after a run of the playbook
docker compose down          # stop everything, the data stays
```

A push does not bring the files of `server/` to the server: after a change of them, run the
playbook, and before the push when the new API needs it. After a change of the nginx file, then also
`docker compose up -d --force-recreate nginx`.

> **Never run `docker compose down -v` on the server.** `-v` deletes the volumes: the whole database
> and the certificates.

## 🔄 Deploy of the API

A push of `main` is a release. When the checks are green, GitHub Actions builds the image, keeps it
in its registry under the number of the commit, and calls `deploy.sh` on the server. The script
makes a copy of the database, applies the migrations while the earlier version still works, starts
the new one and waits for its `/health`. The API is away for a few seconds.

On any error the earlier version stays or comes back, the run on GitHub is red, and GitHub sends a
letter. A push that comes during a deploy waits for its end.

To go back by hand, call the same script on the server, in `/opt/swoosh`, with the full number of an
earlier commit: one with a green "Deploy of the API" in the list of runs.

```bash
./scripts/deploy.sh <commit>
```

The database does not go back with it: a migration that was applied stays. The next push of `main`
brings the newest version again.

The very first image creates the package `swoosh-api` on GitHub, and the registry may refuse it with
`denied`: start the failed job again. The server pulls only a public package; its visibility is in
Package settings.

## 💾 Copies of the Database

Every night at 02:17 cron runs `backup.sh` on the server. It sends a dump of the database to the R2
bucket `swoosh-backups`, named by the date and time in UTC. R2 deletes a copy after 30 days.

When a copy fails, the bot of the shop writes to its chat; a good copy sends nothing. A server that
does not answer can not write, so [UptimeRobot](https://uptimerobot.com) opens
`https://<API_DOMAIN>/health` from outside and sends a letter when it fails and when it is back. It
is set up by hand, in its dashboard.

On the server, in `/opt/swoosh`:

```bash
./scripts/backup.sh   # a copy now; a deploy makes one by itself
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
./scripts/backup.sh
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

The migrations are for a copy that is older than the API. On a new server, first do steps 1 and 2 of
[The first start](#the-first-start). The pictures are not in the copy: they stay in their own
buckets.

## 🌍 Terraform

`terraform/cloudflare/` describes what the shop has in Cloudflare: the R2 buckets with their CORS
and lifecycle rules, the Turnstile widget and the DNS records. The server is not there: its host has
no provider for Terraform.

The state lies in the R2 bucket `swoosh-terraform`, made by hand.

Install Terraform 1.17 and fill `terraform/.env.terraform`. It is apart from the settings of the
server: these keys rule the DNS and the buckets, and the server must not have them. Then, in Bash,
in `deploy/terraform/cloudflare/`:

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
