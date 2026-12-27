# Deploy

How the API runs on a server: nginx, the API and PostgreSQL in Docker Compose on one machine. The
server itself arrives with MY-949. The settings of Cloudflare are here too, see
[Terraform](#terraform).

| File                          | What it is                                                                                   |
| ----------------------------- | -------------------------------------------------------------------------------------------- |
| `docker-compose.yml`          | nginx, the API, PostgreSQL, and certbot when called                                          |
| `nginx/default.conf.template` | HTTPS and the way to the API; the domain is filled in                                        |
| `.env.example`                | Describes the settings; `.env` with the real values stays out of git                         |
| `docker-compose.dev.yml`      | Only for development: the databases and the file storage                                     |
| `seaweedfs.dev.json`          | Only for development: the access keys of SeaweedFS, the local S3 storage, and what is public |

Only nginx has open ports, 80 and 443. The API and the database are reached inside the Docker
network alone.

## Settings

Create `.env` next to `.env.example`, which describes every variable. A value with `$` or `#` goes
in single quotes, or Compose changes it.

`PORT`, `TRUST_PROXY` and `DATABASE_URL` are set in `docker-compose.yml`.

## Try it on your computer

Ports 80 and 443 must be free. Build the image in the root of the repository:

```bash
docker build -f apps/api/Dockerfile -t swoosh-api .
```

Fill `.env` with these values. The keys of outside services are made up: the API starts, but
letters, payments and files do not work.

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

## Certificate on a server

The domain must already lead to the server. The first certificate is taken before nginx starts,
while port 80 is free:

```bash
docker compose run --rm -p 80:80 certbot certonly --standalone -d <API_DOMAIN> -m <your email> --agree-tos
```

It lasts 90 days. Renewal goes through the running nginx, which then has to read the new file:

```bash
docker compose run --rm certbot renew --webroot -w /var/www/certbot
docker compose exec nginx nginx -s reload
```

`renew` does nothing while the certificate is fresh, so it can be run often.

## Everyday commands

```bash
docker compose ps            # what runs and whether it is healthy
docker compose logs -f api   # the log of the API
docker compose up -d --wait  # apply a change of .env
docker compose down          # stop everything, the data stays
```

After a change of the nginx file, run `docker compose up -d --force-recreate nginx`.

To update the API, give the new image its own tag, write it into `API_IMAGE`, then apply its
migrations and start it:

```bash
docker compose run --rm api node node_modules/drizzle-kit/bin.js migrate
docker compose up -d --wait
```

To go back, write the earlier tag and run only the second command. The database does not go back
with it: a migration that was applied stays.

> **Never run `docker compose down -v` on the server.** `-v` deletes the volumes: the whole database
> and the certificates.

## Terraform

`terraform/` describes what the shop has in Cloudflare: the R2 buckets with their CORS and lifecycle
rules, the Turnstile widget and the DNS records. The server is not there yet (MY-963).

| File            | What it is                                                           |
| --------------- | -------------------------------------------------------------------- |
| `cloudflare.tf` | The buckets, the widget and the records                              |
| `variables.tf`  | The ids of the account and the zone                                  |
| `backend.tf`    | Where the state lies: the R2 bucket `swoosh-terraform`, made by hand |
| `versions.tf`   | The versions of Terraform and of the Cloudflare provider             |
| `.env.example`  | Describes the keys; `.env` with the real values stays out of git     |

Install Terraform 1.17 and create `.env` next to `.env.example`. Then, in Bash, in
`deploy/terraform/`:

```bash
set -a; . <(tr -d '\r' < .env); set +a   # the keys, for this terminal only
terraform init                            # once, and after a change of the versions
terraform plan                            # what would change; changes nothing
terraform apply                           # shows the plan again and asks before it changes anything
```

Read the whole plan before you answer `yes`. `-` removes and `-/+` removes and creates again:
without the records of Resend, for example, letters are not accepted. The buckets, the address of
the files and the widget are guarded: Terraform refuses to remove them while their block is in the
code.

> **The state holds secrets.** Never copy `terraform.tfstate` or a saved plan into git or a chat.
