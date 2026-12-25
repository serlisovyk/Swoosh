import { registerEnumType } from '@nestjs/graphql'

export const CART_ITEM_STATE = {
  AVAILABLE: 'AVAILABLE',
  NOT_ENOUGH_STOCK: 'NOT_ENOUGH_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  WITHDRAWN: 'WITHDRAWN',
} as const

export type CartItemState =
  (typeof CART_ITEM_STATE)[keyof typeof CART_ITEM_STATE]

registerEnumType(CART_ITEM_STATE, {
  name: 'CartItemState',
  description: 'Whether a line of the cart can be bought',
  valuesMap: {
    AVAILABLE: { description: 'The whole quantity can be bought' },
    NOT_ENOUGH_STOCK: { description: 'The stock is smaller than the quantity' },
    OUT_OF_STOCK: { description: 'No pair of the size is left' },
    WITHDRAWN: { description: 'The product is withdrawn from sale' },
  },
})
