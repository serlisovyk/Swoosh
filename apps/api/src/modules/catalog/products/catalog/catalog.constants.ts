import { asc, desc } from 'drizzle-orm'
import { products } from '../products.tables'

export const FILTER_VALUES_MAX = 50

export const FILTER_OPTIONS_MAX = 100

export const SEARCH_SIMILARITY = 0.3

export const CARD_PHOTOS_MAX = 5

export const PRODUCT_SORT = {
  NEWEST: 'NEWEST',
  OLDEST: 'OLDEST',
  PRICE_ASC: 'PRICE_ASC',
  PRICE_DESC: 'PRICE_DESC',
  RATING_DESC: 'RATING_DESC',
} as const

const NEWEST_FIRST = [desc(products.createdAt), desc(products.id)]

export const ORDER_BY_SORT = {
  [PRODUCT_SORT.NEWEST]: NEWEST_FIRST,
  [PRODUCT_SORT.OLDEST]: [asc(products.createdAt), asc(products.id)],
  [PRODUCT_SORT.PRICE_ASC]: [asc(products.price), asc(products.id)],
  [PRODUCT_SORT.PRICE_DESC]: [desc(products.price), desc(products.id)],
  [PRODUCT_SORT.RATING_DESC]: NEWEST_FIRST,
}
