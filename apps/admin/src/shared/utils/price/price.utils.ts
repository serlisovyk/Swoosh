import { CENTS_IN_DOLLAR, PRICE_MAX } from '@swoosh/shared'
import { PRICE_PATTERN } from '../../constants'

export function toCents(text: string): number | undefined {
  const [, dollars, cents = ''] = PRICE_PATTERN.exec(text.trim()) ?? []

  if (dollars === undefined) return

  return Number(dollars) * CENTS_IN_DOLLAR + Number(cents.padEnd(2, '0'))
}

export function toSumInCents(text: string): number | undefined {
  const cents = toCents(text)

  if (cents !== undefined && cents <= PRICE_MAX) return cents
}

export function formatCents(cents: number): string {
  const rest = cents % CENTS_IN_DOLLAR
  const dollars = (cents - rest) / CENTS_IN_DOLLAR

  if (rest === 0) return String(dollars)

  return `${dollars}.${String(rest).padStart(2, '0')}`
}
