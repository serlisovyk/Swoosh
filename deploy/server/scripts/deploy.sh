#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

commit=${SSH_ORIGINAL_COMMAND:-${1:-}}

if [[ ! $commit =~ ^[0-9a-f]{40}$ ]]; then
  echo 'Give the full number of a commit'
  exit 1
fi

exec 9< .
flock -w 300 9 || { echo 'Another deploy is still running'; exit 1; }

image=ghcr.io/serlisovyk/swoosh-api:$commit
earlier=$(docker compose images -q api)

if [ -z "$earlier" ]; then
  earlier=$(docker image inspect -f '{{.Id}}' swoosh-api 2> /dev/null || true)
fi

go_back() {
  result='the earlier version stays'

  if [ -z "$earlier" ]; then
    result='there is no earlier version'
  elif ! { docker tag "$earlier" swoosh-api && docker compose up -d --wait api; } > /dev/null 2>&1; then
    result='the earlier version did not start either'
  fi

  echo "The deploy failed, $result"
  exit 1
}

trap go_back EXIT

docker image prune -f > /dev/null

docker pull -q "$image"
docker tag "$image" swoosh-api
docker image rm "$image" > /dev/null

./scripts/backup.sh
docker compose run --rm -T api node node_modules/drizzle-kit/bin.js migrate < /dev/null
docker compose up -d --wait api

trap - EXIT
echo "The API runs the version $commit"
