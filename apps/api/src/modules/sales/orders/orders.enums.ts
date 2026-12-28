import { registerEnumType } from '@nestjs/graphql'

export const ORDER_STATUS = {
  PROCESSING: 'PROCESSING',
  SENT: 'SENT',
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

export const ORDER_SORT = {
  NUMBER_ASC: 'NUMBER_ASC',
  NUMBER_DESC: 'NUMBER_DESC',
  TOTAL_ASC: 'TOTAL_ASC',
  TOTAL_DESC: 'TOTAL_DESC',
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

export type PaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD]

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS]

export type OrderSort = (typeof ORDER_SORT)[keyof typeof ORDER_SORT]

registerEnumType(ORDER_SORT, {
  name: 'OrderSort',
  description: 'The order of a list of orders',
  valuesMap: {
    NUMBER_ASC: { description: 'By number, the oldest first' },
    NUMBER_DESC: { description: 'By number, the newest first' },
    TOTAL_ASC: {
      description:
        'The smallest total first; orders of one total by number, the newest first',
    },
    TOTAL_DESC: {
      description:
        'The biggest total first; orders of one total by number, the newest first',
    },
  },
})

registerEnumType(PAYMENT_STATUS, {
  name: 'PaymentStatus',
  description: 'Where the money of an order paid online is',
  valuesMap: {
    UNPAID: { description: 'No money came' },
    PAID: { description: 'The money came' },
    REFUNDING: { description: 'The money is being returned' },
    REFUNDED: { description: 'The money is returned' },
    REFUND_FAILED: { description: 'The return did not succeed' },
  },
})

registerEnumType(ORDER_STATUS, {
  name: 'OrderStatus',
  description: 'How far an order is',
  valuesMap: {
    PROCESSING: { description: 'Placed and not sent yet' },
    SENT: { description: 'Sent by courier or ready for pickup in the shop' },
    COMPLETED: { description: 'The buyer got it' },
    CANCELLED: { description: 'Cancelled, the pairs are back in stock' },
  },
})

registerEnumType(PAYMENT_METHOD, {
  name: 'PaymentMethod',
  description: 'How the buyer pays for an order',
  valuesMap: {
    ONLINE: { description: 'By card on the page of Stripe' },
    CARD_ON_RECEIPT: {
      description: 'By card when the order is delivered or picked up',
    },
    CASH: { description: 'In cash when the order is delivered or picked up' },
  },
})
