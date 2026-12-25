import { registerEnumType } from '@nestjs/graphql'

export const DELIVERY_METHOD = {
  PICKUP: 'PICKUP',
  COURIER: 'COURIER',
} as const

export type DeliveryMethod =
  (typeof DELIVERY_METHOD)[keyof typeof DELIVERY_METHOD]

registerEnumType(DELIVERY_METHOD, {
  name: 'DeliveryMethod',
  description: 'How an order reaches the buyer',
  valuesMap: {
    PICKUP: { description: 'The buyer picks it up in a shop, for free' },
    COURIER: { description: 'A courier brings it to the address' },
  },
})
