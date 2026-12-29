import { jest } from '@jest/globals'
import { screen } from '@testing-library/react'
import { PhotoState, ReviewStatus, UserRole } from '@/shared/graphql/generated'
import type { ApiAnswer, ReviewOverrides, ReviewsAnswerParts } from '../types'
import { createRefusal, createUserAnswer } from './answers.utils'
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
      __typename: 'ReviewedProduct' as const,
      id: 'product-1',
      name: 'Harbor Low',
      slug: 'harbor-low',
    },
    photos: [] as object[],
    ...overrides,
  }
}

export function createReviewPhoto(
  id: string,
  state: PhotoState = PhotoState.READY,
  signature = 'first',
) {
  const widths = state === PhotoState.READY ? [360, 1080] : []
  const sizes = widths.map((width) => ({
    __typename: 'PhotoSize' as const,
    width,
    url: `http://localhost:8334/${id}-${width}.webp?signature=${signature}`,
  }))

  return { __typename: 'OwnReviewPhoto', fileId: id, state, sizes }
}

export function createReviewsAnswer({
  items = [createReview()],
  total = items.length,
}: ReviewsAnswerParts = {}) {
  const adminReviews = { __typename: 'AdminReviewsPage', total, items }

  return { data: { adminReviews } }
}

function createDecisionAnswer(operationName: string) {
  const isPublished = operationName === 'PublishReview'
  const review = {
    __typename: 'AdminReview',
    id: 'review-1',
    status: isPublished ? ReviewStatus.PUBLISHED : ReviewStatus.REJECTED,
    version: 1,
  }
  const field = isPublished ? 'publishReview' : 'rejectReview'

  return { data: { [field]: review } }
}

export function stubReviewsApi(role: UserRole = UserRole.MANAGER) {
  const api = stubApi()

  const reviews =
    jest.fn<(variables: unknown) => ApiAnswer | Promise<ApiAnswer>>()

  const decide =
    jest.fn<
      (name: string, variables: unknown) => ApiAnswer | Promise<ApiAnswer>
    >()

  reviews.mockReturnValue(createReviewsAnswer())
  decide.mockImplementation(createDecisionAnswer)
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createUserAnswer(role)
    if (operationName === 'PublishReview') {
      return decide(operationName, variables)
    }
    if (operationName === 'RejectReview') {
      return decide(operationName, variables)
    }

    return reviews(variables)
  })

  return { ...api, reviews, decide }
}

export function findCard(name: string) {
  return screen.findByRole('article', { name })
}

export function createGuestReview(overrides: ReviewOverrides = {}) {
  const { text, version, authorName, authorEmail, photos, ...review } =
    createReview()

  return {
    ...review,
    __typename: 'GuestReview' as const,
    published: null,
    ...overrides,
  }
}

export function createGuestReviewsAnswer(items = [createGuestReview()]) {
  const guestReviews = {
    __typename: 'GuestReviewsPage',
    total: items.length,
    items,
  }

  return { data: { guestReviews } }
}

export function stubGuestReviewsApi() {
  const api = stubApi()

  const reviews = jest.fn<(variables: unknown) => ApiAnswer>()

  reviews.mockReturnValue(createGuestReviewsAnswer())
  api.answer.mockImplementation((operationName, variables) => {
    if (operationName === 'CurrentUser') return createRefusal('UNAUTHORIZED')
    if (operationName === 'GuestReviews') return reviews(variables)

    return new Error(`A guest sent ${operationName}`)
  })

  function getOperationNames() {
    return api.request.mock.calls.map(([call]) => call.operationName)
  }

  return { ...api, reviews, getOperationNames }
}
