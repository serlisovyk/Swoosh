# Compose and nginx Plan

**Goal:** one command starts nginx, the API and PostgreSQL as they will run on the server, and this
is tried on the author's computer before a server is bought. Linear: MY-948.

Atrium has no server set-up to follow. The Compose file keeps the style of the one for development,
which moves here from the root as `docker-compose.dev.yml`, with its `seaweedfs.dev.json`.

## Files

In `deploy/`, new:

- `docker-compose.yml`, project `swoosh-server`, so its volumes are not those of development.
  - `postgres`: 18, data in a volume, no open port, a health check.
  - `api`: the image named by `API_IMAGE` in `.env`, so an earlier version is one line away; starts
    after the database is healthy; 40 seconds to stop, because running jobs get 30.
  - `nginx`: the only one with open ports, 80 and 443.
  - `certbot`: in a profile, so it runs only when called. It shares the certificates and the folder
    of its challenge with nginx.
  - The first three restart by themselves; their logs are limited in size.
- `nginx/default.conf.template`: the image of nginx fills in `API_DOMAIN`. Port 80 answers the
  challenge of certbot and sends the rest to HTTPS; port 443 passes everything to the API.
- `.env.example`: the values of the server.
- `README.md`: the first start, everyday commands, what never to run.

Outside: `ai/map.md`, the stack in `AGENTS.md`, the root `README.md`, a decision record.

## Choices

- **HTTPS also on the author's computer**, with a certificate that `openssl` makes for `localhost`.
  The same nginx file runs in both places. An own file for local HTTP would test something else.
- **The address of the visitor:** nginx overwrites `X-Forwarded-For` instead of adding to it, and
  the API trusts one proxy. What a visitor puts into the header never reaches the API.
- **nginx asks Docker for the address of the API again** every 10 seconds. Otherwise a new container
  of the API gets another address and nginx answers 502 until it is restarted.
- **Compose sets `PORT`, `TRUST_PROXY` and `DATABASE_URL`**, not `.env`: they follow from this
  set-up, and a wrong one would break the limits quietly.

## Check by hand

- One command after the certificate: `/health` through nginx is 200, `http` leads to `https`.
- From the computer neither the API nor the database answers past nginx.
- `down` and a new start keep the data; the volumes of development are untouched.
- The limit: one address is refused after 60 calls also with a made-up `X-Forwarded-For`, another
  address is still served.
- A stopped database gives 503 and recovers; a killed API comes back; a new container of the API is
  found without a restart of nginx.
- certbot gets and renews a certificate from Pebble, the test server of Let's Encrypt, by the
  commands of the README. The real one is a part of MY-949.

`pnpm verify`. There is no code, so no new test.
