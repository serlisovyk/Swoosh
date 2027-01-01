import { asc, desc } from 'drizzle-orm'
import { reviews } from './reviews.tables'
import { REVIEW_SORT } from './reviews.enums'

const NEWEST_FIRST = [desc(reviews.createdAt), desc(reviews.id)]

export const ORDER_BY_SORT = {
  [REVIEW_SORT.NEWEST]: NEWEST_FIRST,
  [REVIEW_SORT.HIGHEST_RATING]: [desc(reviews.rating), ...NEWEST_FIRST],
  [REVIEW_SORT.LOWEST_RATING]: [asc(reviews.rating), ...NEWEST_FIRST],
}
