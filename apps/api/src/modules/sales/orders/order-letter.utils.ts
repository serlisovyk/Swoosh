import {
  ORDER_ACCOUNT,
  type OrderAccount,
  type OrderRecipient,
  type LetterShop,
} from '@/common/email'
import { toOrder, toOrderShop } from './orders.utils'
import { ORDER_STATUS, PAYMENT_STATUS } from './orders.enums'
import { DELIVERY_LABELS, PAYMENT_LABELS } from './orders.constants'
import type { OrderRow, OrderWithItems } from './orders.types'

export function toOrderAccount(userId: string | undefined): OrderAccount {
  if (userId) return ORDER_ACCOUNT.CREATED

  return ORDER_ACCOUNT.TAKEN
}

export function toSentShop(
  order: OrderRow,
  hoursByShopId: Map<string, string>,
): LetterShop | undefined {
  if (order.status !== ORDER_STATUS.SENT) return

  return toOrderShop(order, hoursByShopId)
}

export function toOrderLetter(
  saved: OrderWithItems,
  account: OrderAccount | undefined,
  hoursByShopId: Map<string, string>,
): OrderRecipient {
  const { email, accessToken } = saved.order

  const order = toOrder(saved, hoursByShopId)

  return {
    to: email,
    token: accessToken,
    number: order.number,
    createdAt: order.createdAt.toISOString(),
    items: order.items,
    subtotal: order.subtotal,
    discount: order.discount,
    promoCode: order.promoCode,
    promoDiscount: order.promoDiscount,
    deliveryPrice: order.deliveryPrice,
    total: order.total,
    delivery: DELIVERY_LABELS[order.deliveryMethod],
    payment: PAYMENT_LABELS[order.paymentMethod],
    shop: order.shop,
    isPaymentDue: order.paymentStatus === PAYMENT_STATUS.UNPAID,
    account,
  }
}
