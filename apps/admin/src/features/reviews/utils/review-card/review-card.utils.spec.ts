import { describe, expect, test } from '@jest/globals'
import { ReviewStatus } from '@/shared/graphql/generated'
import { createGuestReview, createReviewPhoto } from '@/tests/utils'
import { toGuestCard } from './review-card.utils'

function toPhotoIds(signature: string) {
  const { sizes } = createReviewPhoto('side', undefined, signature)
  const published = {
    __typename: 'GuestReviewContent' as const,
    text: 'Light.',
    authorName: null,
    photos: [{ __typename: 'ReviewPhoto' as const, sizes }],
  }
  const review = createGuestReview({ status: ReviewStatus.PUBLISHED })

  const card = toGuestCard({ ...review, published })

  return card.photos.map(({ id }) => id)
}

describe('toGuestCard', () => {
  test('names a photo the same when its link is signed anew', () => {
    expect(toPhotoIds('second')).toEqual(toPhotoIds('first'))
  })
})
