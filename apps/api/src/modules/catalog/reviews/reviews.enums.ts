import { registerEnumType } from '@nestjs/graphql'

export const REVIEW_STATUS = {
  PENDING: 'PENDING',
  PUBLISHED: 'PUBLISHED',
  REJECTED: 'REJECTED',
} as const

export type ReviewStatus = (typeof REVIEW_STATUS)[keyof typeof REVIEW_STATUS]

registerEnumType(REVIEW_STATUS, {
  name: 'ReviewStatus',
  description: 'Where a review stands in the check of the staff',
  valuesMap: {
    PENDING: { description: 'Waits for the staff, not shown' },
    PUBLISHED: {
      description: 'Accepted by the staff, shown while the product is on sale',
    },
    REJECTED: { description: 'Refused by the staff, not shown' },
  },
})

export const REVIEW_SORT = {
  NEWEST: 'NEWEST',
  HIGHEST_RATING: 'HIGHEST_RATING',
  LOWEST_RATING: 'LOWEST_RATING',
} as const

export type ReviewSort = (typeof REVIEW_SORT)[keyof typeof REVIEW_SORT]

registerEnumType(REVIEW_SORT, {
  name: 'ReviewSort',
  description:
    'The order of the reviews of a product; equal ratings go newest first',
})
