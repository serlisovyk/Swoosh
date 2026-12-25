import { registerEnumType } from '@nestjs/graphql'

export const ORDER_STATUS = {
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const

export const PAYMENT_METHOD = {
  ONLINE: 'ONLINE',
  CARD_ON_RECEIPT: 'CARD_ON_RECEIPT',
  CASH: 'CASH',
} as const

export const PAYMENT_STATUS = {
  UNPAID: 'UNPAID',
  PAID: 'PAID',
  REFUNDING: 'REFUNDING',
  REFUNDED: 'REFUNDED',
  REFUND_FAILED: 'REFUND_FAILED',
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

export type PaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD]

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]

registerEnumType(PAYMENT_STATUS, { name: 'PaymentStatus' })

registerEnumType(ORDER_STATUS, { name: 'OrderStatus' })

registerEnumType(PAYMENT_METHOD, { name: 'PaymentMethod' })
