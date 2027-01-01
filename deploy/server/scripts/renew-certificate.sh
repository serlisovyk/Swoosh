#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

source scripts/common.sh

trap 'report "The renewal of the certificate or the reload of nginx failed"' ERR

docker compose run --rm -T certbot renew --webroot -w /var/www/certbot
docker compose exec -T nginx nginx -s reload
