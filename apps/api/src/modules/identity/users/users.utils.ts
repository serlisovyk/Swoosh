export function normalizeEmail(value: unknown): unknown {
  if (typeof value !== 'string') return value

  return value.trim().toLowerCase()
}

export function isOnlyAdmin(adminIds: string[], userId: string): boolean {
  return adminIds.length === 1 && adminIds.includes(userId)
}
