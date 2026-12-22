export function trimText(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim()
}

export function normalizeEmail(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim().toLowerCase()
}
