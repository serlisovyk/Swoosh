import type { PlacedOrderFieldsFragment } from '@/shared/graphql/generated'
import { CART, EMPTY_CART } from './cart.constants'
import { DELIVERY } from './delivery.constants'

export const REQUEST_ID = '5f0c6a4e-2b1d-4a3e-9c55-0d6f1c2b7a10'

export const PLACED_ORDER: PlacedOrderFieldsFragment = {
  __typename: 'Order',
  id: 'order-1',
  number: 10001,
  createdAt: '2026-12-26T10:00:00.000Z',
  status: 'PROCESSING',
  paymentMethod: 'CASH',
  paymentStatus: null,
  deliveryMethod: 'PICKUP',
  shop: { __typename: 'OrderShop', name: 'Swoosh Harbor' },
  items: [
    {
      __typename: 'OrderItem',
      name: 'Runner',
      slug: 'runner',
      color: 'Black',
      size: 41,
      quantity: 2,
      sum: 15800,
    },
  ],
  subtotal: 16800,
  discount: 1000,
  promoCode: 'WINTER',
  promoDiscount: 500,
  deliveryPrice: 0,
  total: 15300,
}

export const CHECKOUT_DELIVERY = {
  ...DELIVERY,
  shops: [
    ...DELIVERY.shops,
    {
      __typename: 'PickupShop' as const,
      id: 'hill',
      name: 'Swoosh Hill',
      address: '2 Hill Road',
      openingHours: 'Daily from 10 AM to 6 PM',
    },
  ],
}

export const CART_ANSWER = { data: { cart: CART } }

export const EMPTY_CART_ANSWER = { data: { cart: EMPTY_CART } }

export const ORDER_ANSWER = { data: { createOrder: PLACED_ORDER } }

export const NO_ADDRESS_ANSWER = { data: { myAddress: null } }
