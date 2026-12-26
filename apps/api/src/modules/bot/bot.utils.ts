import { formatPrice } from '@swoosh/shared'
import type { OrderTotals } from '@/modules/sales/orders'

export function toDayStart(moment: Date): Date {
  return new Date(new Date(moment).setUTCHours(0, 0, 0, 0))
}

export function toTodayText(
  { count, total }: OrderTotals,
  registrations: number,
): string {
  return [
    '📊 Today',
    `Orders: ${count}`,
    `Total: ${formatPrice(total)}`,
    `Registrations: ${registrations}`,
  ].join('\n')
}

export function toPendingText(
  reviews: number,
  individualOrders: number,
): string {
  return [
    '⏳ Waiting for you',
    `Reviews: ${reviews}`,
    `Individual orders: ${individualOrders}`,
  ].join('\n')
}
