import { jest } from '@jest/globals'
import { screen } from '@testing-library/react'
import { ReviewStatus, UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, ReviewOverrides, ReviewsAnswerParts } from '../types'
import { createUserAnswer } from './answers.utils'
import { stubApi } from './api.utils'

export function createReview(overrides: ReviewOverrides = {}) {
  const writtenAt = new Date('2026-12-28T10:42:00').toISOString()

  return {
    __typename: 'AdminReview',
    id: 'review-1',
    rating: 4,
    text: 'Light and soft.',
    status: ReviewStatus.PENDING,
    version: 1,
    createdAt: writtenAt,
    updatedAt: writtenAt,
    authorName: 'Jane Doe',
    authorEmail: 'jane@example.com',
    product: {
      __typename: 'ReviewedProduct',
      id: 'product-1',
      name: 'Harbor Low',
      slug: 'harbor-low',
    },
    ...overrides,
  }
}

export function createReviewsAnswer({
  items = [createReview()],
  total = items.length,
}: ReviewsAnswerParts = {}) {
  const adminReviews = { __typename: 'AdminReviewsPage', total, items }

  return { data: { adminReviews } }
}

export function stubReviewsApi(role: UserRole = UserRole.MANAGER) {
  const api = stubApi()

  const reviews =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  reviews.mockReturnValue(createReviewsAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer(role)

    return reviews(variables)
  })

  return { ...api, reviews }
}

export function findCard(name: string) {
  return screen.findByRole('article', { name })
}
