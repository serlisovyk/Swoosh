import { registerEnumType } from '@nestjs/graphql'

export const DELIVERY_METHOD = {
  PICKUP: 'PICKUP',
  COURIER: 'COURIER',
} as const

export type DeliveryMethod =
  (typeof DELIVERY_METHOD)[keyof typeof DELIVERY_METHOD]

registerEnumType(DELIVERY_METHOD, { name: 'DeliveryMethod' })
