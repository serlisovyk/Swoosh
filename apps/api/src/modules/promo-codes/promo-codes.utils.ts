export function normalizePromoCode(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim().toUpperCase()
}
