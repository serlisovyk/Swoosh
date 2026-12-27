import {
  formatDeliveryPrice,
  formatPrice,
  ORDER_STATUS_LABELS,
} from '@swoosh/shared'
import type { OrderData, PairRow, SumLine } from '../../types'
import { formatDateTime } from '../format-date-time'

export function toPairRows(items: OrderData['items']): PairRow[] {
  return items.map((item) => ({
    ...item,
    id: `${item.slug}-${item.color}-${item.size}`,
  }))
}

function toDiscountLines(label: string, discount: number): SumLine[] {
  if (discount === 0) return []

  return [{ label, value: `-${formatPrice(discount)}` }]
}

export function toSumLines(order: OrderData): SumLine[] {
  const { subtotal, discount, promoCode, promoDiscount, deliveryPrice, total } =
    order

  return [
    { label: 'Subtotal', value: formatPrice(subtotal) },
    ...toDiscountLines('Sale', discount),
    ...toDiscountLines(`Promo code ${promoCode}`, promoDiscount),
    { label: 'Delivery', value: formatDeliveryPrice(deliveryPrice) },
    { label: 'Total', value: formatPrice(total) },
  ]
}

export function toStatusChange(
  status: OrderData['status'],
  changedAt: string,
  author: OrderData['statusChangedBy'],
): string {
  const change = `${ORDER_STATUS_LABELS[status]} ${formatDateTime(changedAt)}`

  if (!author) return change

  return `${change} by ${author.name ?? author.email}`
}
