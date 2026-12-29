import { registerEnumType } from '@nestjs/graphql'

export const NOTIFICATION_EVENT = {
  ORDER_PLACED: 'ORDER_PLACED',
  INDIVIDUAL_ORDER_SENT: 'INDIVIDUAL_ORDER_SENT',
  CONTACT_REQUEST_SENT: 'CONTACT_REQUEST_SENT',
  REVIEW_PENDING: 'REVIEW_PENDING',
  REFUND_FAILED: 'REFUND_FAILED',
} as const

export type NotificationEvent =
  (typeof NOTIFICATION_EVENT)[keyof typeof NOTIFICATION_EVENT]

registerEnumType(NOTIFICATION_EVENT, {
  name: 'NotificationEvent',
  description: 'What happened that the staff is told about',
  valuesMap: {
    ORDER_PLACED: { description: 'An order was placed, paid or not' },
    INDIVIDUAL_ORDER_SENT: {
      description: 'A request for an individual order was sent',
    },
    CONTACT_REQUEST_SENT: {
      description: 'A message of the contact form was sent',
    },
    REVIEW_PENDING: {
      description: 'A review was written, or a checked one was edited',
    },
    REFUND_FAILED: {
      description: 'The money of an order could not be returned',
    },
  },
})
