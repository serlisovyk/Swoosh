setting() {
  sed -n "s/^$1=//p" .env | tr -d "'\"\r"
}

report() {
  echo "$1"

  curl --silent --show-error --fail --max-time 30 --output /dev/null --config - \
    --data-urlencode "chat_id=$(setting TELEGRAM_CHAT_ID)" --data-urlencode "text=$1" \
    <<< "url = \"https://api.telegram.org/bot$(setting TELEGRAM_BOT_TOKEN)/sendMessage\"" \
    || echo 'The message was not sent'
}
