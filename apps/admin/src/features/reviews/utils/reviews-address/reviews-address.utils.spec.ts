import { describe, expect, test } from '@jest/globals'
import { ReviewStatus } from '@/shared/graphql/generated'
import { readReviewTab, toReviewsInput } from './reviews-address.utils'

function readStatus(query: string) {
  return readReviewTab(new URLSearchParams(query)).status
}

describe('readReviewTab', () => {
  test.each([
    ['', ReviewStatus.PENDING],
    ['status=published', ReviewStatus.PUBLISHED],
    ['status=rejected', ReviewStatus.REJECTED],
    ['status=unknown', ReviewStatus.PENDING],
  ])('reads the tab of %j', (query, status) => {
    expect(readStatus(query)).toBe(status)
  })
})

describe('toReviewsInput', () => {
  test('asks for ten reviews of the tab', () => {
    const tab = readReviewTab(new URLSearchParams('status=rejected'))

    expect(toReviewsInput(tab, 3)).toEqual({
      status: ReviewStatus.REJECTED,
      page: 3,
      pageSize: 10,
    })
  })
})
