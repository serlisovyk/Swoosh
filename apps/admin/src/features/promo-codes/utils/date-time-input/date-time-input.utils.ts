function toTwoDigits(value: number): string {
  return String(value).padStart(2, '0')
}

export function toDateTimeInput(date: string): string {
  const local = new Date(date)

  const day = [
    local.getFullYear(),
    toTwoDigits(local.getMonth() + 1),
    toTwoDigits(local.getDate()),
  ].join('-')
  const time = [local.getHours(), local.getMinutes()].map(toTwoDigits).join(':')

  return `${day}T${time}`
}

export function toExpiresAt(
  text: string,
  saved: string | null | undefined,
): string | null {
  if (!text) return null

  if (saved && toDateTimeInput(saved) === text) return saved

  return new Date(text).toISOString()
}
