import { registerEnumType } from '@nestjs/graphql'

export const PRODUCT_SORT = {
  NEWEST: 'NEWEST',
  OLDEST: 'OLDEST',
  PRICE_ASC: 'PRICE_ASC',
  PRICE_DESC: 'PRICE_DESC',
  RATING_DESC: 'RATING_DESC',
} as const

export type ProductSort = (typeof PRODUCT_SORT)[keyof typeof PRODUCT_SORT]

registerEnumType(PRODUCT_SORT, { name: 'ProductSort' })
