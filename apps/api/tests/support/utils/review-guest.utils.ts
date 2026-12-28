import type { INestApplication } from '@nestjs/common'
import { sendQuery } from './app.utils'
import { OPEN_REVIEWS } from './review-guest.constants'
import type { OpenReviewsAnswer } from './review-guest.types'

function isAnswer(value: unknown): value is OpenReviewsAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

export async function findOpenReviews(
  app: INestApplication,
  productId: string,
): Promise<object[]> {
  const answer = await sendQuery(app, OPEN_REVIEWS, { input: { productId } })

  if (!isAnswer(answer)) throw new Error('No data in the answer')

  return answer.data.reviews.items
}
