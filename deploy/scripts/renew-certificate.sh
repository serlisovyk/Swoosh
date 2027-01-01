#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

docker compose run --rm -T certbot renew --webroot -w /var/www/certbot
docker compose exec -T nginx nginx -s reload
