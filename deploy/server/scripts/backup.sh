#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

source scripts/common.sh

send_copy() {
  curl --silent --show-error --fail --max-time 600 --config - \
    --aws-sigv4 "aws:amz:$(setting S3_REGION):s3" --upload-file "$copy" \
    "$(setting S3_ENDPOINT)/swoosh-backups/$(date --utc +%Y-%m-%d-%H%M%S).dump" \
    <<< "user = \"$(setting BACKUP_ACCESS_KEY_ID):$(setting BACKUP_SECRET_ACCESS_KEY)\""
}

finish() {
  rm -f "$copy"

  if [ -n "$step" ]; then
    report "The copy of the database failed: $step"
    exit 1
  fi
}

step='creating a temporary file'
copy=''
trap finish EXIT

copy=$(mktemp)

step='reading the database'
docker compose exec -T postgres pg_dump -U swoosh -Fc swoosh < /dev/null > "$copy"

step='sending the copy to R2'
send_copy

step=''
echo 'The copy of the database is in R2'
