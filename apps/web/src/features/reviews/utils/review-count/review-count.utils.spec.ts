import { describe, expect, test } from '@jest/globals'
import { formatReviewCount } from './review-count.utils'

describe('formatReviewCount', () => {
  test.each([
    [0, '0 reviews'],
    [1, '1 review'],
    [12, '12 reviews'],
  ])('words %i', (count, words) => {
    const shown = formatReviewCount(count)

    expect(shown).toBe(words)
  })
})
