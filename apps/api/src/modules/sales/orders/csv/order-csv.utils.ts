import {
  DELIVERY_METHOD_LABELS,
  ORDER_STATUS_LABELS_BY_DELIVERY,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  toAddressLine,
} from '@swoosh/shared'
import type { CsvSeparator, CsvValue } from '@/shared/types'
import { markAsText, toCsv, toCsvTime } from '@/shared/utils'
import { toOrderSums } from '../orders.utils'
import { ORDERS_CSV_HEADINGS } from '../orders.constants'
import type { OrderItemRow, OrderRow, OrderWithItems } from '../orders.types'

export function toOrdersCsv(
  orders: OrderWithItems[],
  separator: CsvSeparator,
): string {
  const rows = orders.map(toCsvRow)

  return toCsv(ORDERS_CSV_HEADINGS, rows, separator)
}

function toCsvRow({ order, items }: OrderWithItems): CsvValue[] {
  const { status, paymentMethod, paymentStatus, deliveryMethod } = order
  const { promoDiscount, deliveryPrice } = order

  const paymentState = paymentStatus
    ? PAYMENT_STATUS_LABELS[paymentStatus]
    : null

  const sums = toOrderSums(items, promoDiscount, deliveryPrice)
  const pairCount = items.reduce((count, { quantity }) => count + quantity, 0)

  return [
    order.number,
    toCsvTime(order.createdAt),
    ORDER_STATUS_LABELS_BY_DELIVERY[deliveryMethod][status],
    PAYMENT_METHOD_LABELS[paymentMethod],
    paymentState,
    DELIVERY_METHOD_LABELS[deliveryMethod],
    order.firstName,
    order.lastName,
    order.email,
    markAsText(order.phone),
    toPlace(order),
    items.map(toPairs).join('; '),
    pairCount,
    { cents: sums.subtotal },
    { cents: sums.discount },
    order.promoCode,
    { cents: promoDiscount },
    { cents: deliveryPrice },
    { cents: sums.total },
    order.comment,
  ]
}

function toPlace(order: OrderRow): string {
  const { shopName, shopAddress } = order

  if (shopName && shopAddress) return `${shopName}, ${shopAddress}`

  return toAddressLine(order)
}

function toPairs({ name, color, size, quantity }: OrderItemRow): string {
  return `${name}, ${color}, ${size} x ${quantity}`
}
