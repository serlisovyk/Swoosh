import {
  formatDeliveryPrice,
  formatPrice,
  ORDER_STATUS_LABELS_BY_DELIVERY,
} from '@swoosh/shared'
import type {
  OrderData,
  OrderStatusInfo,
  PairRow,
  StaffOrderData,
  SumLine,
} from '../../types'
import { formatDateTime } from '../format-date-time'
import { isStaffOrder } from '../is-staff-order'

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

function toPromoLabel(order: OrderData) {
  if (!isStaffOrder(order)) return 'Promo code'

  return `Promo code ${order.promoCode}`
}

export function toSumLines(order: OrderData): SumLine[] {
  const { subtotal, discount, promoDiscount, deliveryPrice, total } = order

  return [
    { label: 'Subtotal', value: formatPrice(subtotal) },
    ...toDiscountLines('Sale', discount),
    ...toDiscountLines(toPromoLabel(order), promoDiscount),
    { label: 'Delivery', value: formatDeliveryPrice(deliveryPrice) },
    { label: 'Total', value: formatPrice(total) },
  ]
}

export function toStatusChange(
  { status, deliveryMethod }: OrderStatusInfo,
  changedAt: string,
  author: StaffOrderData['statusChangedBy'],
): string {
  const label = ORDER_STATUS_LABELS_BY_DELIVERY[deliveryMethod][status]
  const change = `${label} ${formatDateTime(changedAt)}`

  if (!author) return change

  return `${change} by ${author.name ?? author.email}`
}
