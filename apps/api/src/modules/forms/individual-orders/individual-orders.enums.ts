import { registerEnumType } from '@nestjs/graphql'

export const INDIVIDUAL_ORDER_STATUS = {
  NEW: 'NEW',
  IN_PROGRESS: 'IN_PROGRESS',
  CONTACTED: 'CONTACTED',
  COMPLETED: 'COMPLETED',
  SPAM: 'SPAM',
  ARCHIVED: 'ARCHIVED',
} as const

export type IndividualOrderStatus =
  (typeof INDIVIDUAL_ORDER_STATUS)[keyof typeof INDIVIDUAL_ORDER_STATUS]

registerEnumType(INDIVIDUAL_ORDER_STATUS, {
  name: 'IndividualOrderStatus',
  description: 'Where the work on a request for an individual order stands',
})
