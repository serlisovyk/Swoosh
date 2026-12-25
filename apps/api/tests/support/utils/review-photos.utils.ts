import type { INestApplication } from '@nestjs/common'
import { askAs } from './account.utils'
import { sendQuery } from './app.utils'
import {
  ADMIN_REVIEW_PHOTOS,
  MY_REVIEW_PHOTOS,
  PUBLIC_REVIEW_PHOTOS,
} from './review-photos.constants'
import type { PhotoAnswer } from './photo-answers.types'
import type { ReviewPhotosAnswer } from './review-photos.types'

function isAnswer(value: unknown): value is ReviewPhotosAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

function toData(answer: unknown): ReviewPhotosAnswer['data'] {
  if (!isAnswer(answer)) throw new Error('No data in the answer')

  return answer.data
}

export async function findPublicPhotos(
  app: INestApplication,
  productId: string,
): Promise<PhotoAnswer[][]> {
  const answer = await sendQuery(app, PUBLIC_REVIEW_PHOTOS, {
    input: { productId },
  })

  return toData(answer).reviews.items.map(({ photos }) => photos)
}

export async function findMyPhotos(
  app: INestApplication,
  cookie: string,
  productId: string,
): Promise<PhotoAnswer[]> {
  const answer = await askAs(app, cookie, MY_REVIEW_PHOTOS, { productId })

  return toData(answer).myReview.review.photos
}

export async function findStaffPhotos(
  app: INestApplication,
  cookie: string,
): Promise<PhotoAnswer[]> {
  const answer = await askAs(app, cookie, ADMIN_REVIEW_PHOTOS, { input: {} })

  return toData(answer).adminReviews.items.flatMap(({ photos }) => photos)
}
