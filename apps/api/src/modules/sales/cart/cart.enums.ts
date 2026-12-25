import { registerEnumType } from '@nestjs/graphql'

export const CART_ITEM_STATE = {
  AVAILABLE: 'AVAILABLE',
  NOT_ENOUGH_STOCK: 'NOT_ENOUGH_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  WITHDRAWN: 'WITHDRAWN',
} as const

export type CartItemState =
  (typeof CART_ITEM_STATE)[keyof typeof CART_ITEM_STATE]

registerEnumType(CART_ITEM_STATE, { name: 'CartItemState' })
