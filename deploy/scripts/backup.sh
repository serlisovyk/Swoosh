#!/usr/bin/env bash
# Sends a copy of the database to R2. A failure is told in the Telegram chat of the shop.
set -euo pipefail

cd "$(dirname "$0")/.."

setting() {
  sed -n "s/^$1=//p" .env | tr -d "'\"\r"
}

# curl reads the keys from its input: in its arguments every process could see them.
send_copy() {
  curl --silent --show-error --fail --max-time 600 --config - \
    --aws-sigv4 "aws:amz:$(setting S3_REGION):s3" --upload-file "$copy" \
    "$(setting S3_ENDPOINT)/swoosh-backups/$(date --utc +%Y-%m-%d-%H%M%S).dump" \
    <<< "user = \"$(setting BACKUP_ACCESS_KEY_ID):$(setting BACKUP_SECRET_ACCESS_KEY)\""
}

send_message() {
  curl --silent --show-error --fail --max-time 30 --output /dev/null --config - \
    --data-urlencode "chat_id=$(setting TELEGRAM_CHAT_ID)" --data-urlencode "text=$1" \
    <<< "url = \"https://api.telegram.org/bot$(setting TELEGRAM_BOT_TOKEN)/sendMessage\""
}

finish() {
  rm -f "$copy"

  if [ -n "$step" ]; then
    echo "The copy of the database failed: $step"
    send_message "The copy of the database failed: $step" || echo 'The message was not sent'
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
