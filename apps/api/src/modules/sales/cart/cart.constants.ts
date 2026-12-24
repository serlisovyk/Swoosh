import { minutes } from '@nestjs/throttler'

export const CART_COOKIE_NAME = 'swoosh_cart'

export const CART_LIFETIME_SECONDS = 30 * 24 * 60 * 60

export const ABANDONED_CARTS_JOB = 'remove-abandoned-carts'

export const ABANDONED_CARTS_CRON = '0 3 * * *'

export const CART_ITEM_STATE = {
  AVAILABLE: 'AVAILABLE',
  NOT_ENOUGH_STOCK: 'NOT_ENOUGH_STOCK',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  WITHDRAWN: 'WITHDRAWN',
} as const

export const CART_ITEM_NOT_FOUND_MESSAGE = 'The size is not in the cart'

export const CART_FULL_MESSAGE = 'The cart is full'

export const CART_NOT_INSERTED_MESSAGE = 'No cart was inserted'

export const PROMO_CODE_LIMIT = { limit: 5, ttl: minutes(1) }
