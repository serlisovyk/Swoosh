import { timingSafeEqual } from 'node:crypto'
import { hashToken } from '@/shared/utils'

export function isSameSecret(
  sent: string | string[] | undefined,
  expected: string | undefined,
): boolean {
  if (typeof sent !== 'string' || !expected) return false

  const sentDigest = Buffer.from(hashToken(sent))
  const expectedDigest = Buffer.from(hashToken(expected))

  return timingSafeEqual(sentDigest, expectedDigest)
}
