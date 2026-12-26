import { ROUTES } from '@/shared/config'
import type { Collection } from '../types'

export const COLLECTION_SIZE = 12

export const COLLECTION_REQUEST_SIZE = COLLECTION_SIZE * 2

export const NEW_ARRIVALS: Collection = {
  heading: 'New arrivals',
  filter: { isNew: true },
  viewAllHref: ROUTES.NEW,
}

export const BEST_SELLERS: Collection = {
  heading: 'Best sellers',
  filter: { isHit: true },
  viewAllHref: ROUTES.HITS,
}

export const ON_SALE: Collection = {
  heading: 'On sale',
  filter: { hasDiscount: true },
  viewAllHref: ROUTES.SALE,
  isWide: true,
}
