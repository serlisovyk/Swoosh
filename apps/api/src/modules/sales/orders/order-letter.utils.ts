import { PICKUP_SHOPS } from '@swoosh/shared'
import {
  ORDER_ACCOUNT,
  type OrderAccount,
  type OrderRecipient,
  type LetterShop,
} from '@/common/email'
import { toOrder } from './orders.utils'
import { ORDER_STATUS, PAYMENT_STATUS } from './orders.enums'
import { DELIVERY_LABELS, PAYMENT_LABELS } from './orders.constants'
import type { OrderRow, OrderWithItems } from './orders.types'

export function toOrderAccount(userId: string | undefined): OrderAccount {
  if (userId) return ORDER_ACCOUNT.CREATED

  return ORDER_ACCOUNT.TAKEN
}

export function toSentShop({
  status,
  shopName,
  shopAddress,
}: OrderRow): LetterShop | undefined {
  if (status !== ORDER_STATUS.SENT) return

  if (!shopName || !shopAddress) return

  const shop = PICKUP_SHOPS.find(({ name }) => name === shopName)

  return {
    name: shopName,
    address: shopAddress,
    openingHours: shop?.openingHours,
  }
}

export function toOrderLetter(
  saved: OrderWithItems,
  account: OrderAccount | undefined,
): OrderRecipient {
  const { email, accessToken } = saved.order

  const order = toOrder(saved)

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
