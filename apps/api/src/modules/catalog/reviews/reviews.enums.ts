import { registerEnumType } from '@nestjs/graphql'

export const REVIEW_STATUS = {
  PENDING: 'PENDING',
  PUBLISHED: 'PUBLISHED',
  REJECTED: 'REJECTED',
} as const

export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS]

registerEnumType(REVIEW_STATUS, { name: 'ReviewStatus' })

export const REVIEW_SORT = {
  NEWEST: 'NEWEST',
  HIGHEST_RATING: 'HIGHEST_RATING',
  LOWEST_RATING: 'LOWEST_RATING',
} as const

export type ReviewSort = (typeof REVIEW_SORT)[keyof typeof REVIEW_SORT]

registerEnumType(REVIEW_SORT, { name: 'ReviewSort' })
