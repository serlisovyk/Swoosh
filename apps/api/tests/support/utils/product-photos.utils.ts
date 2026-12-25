import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { askAs } from './account.utils'
import { PRODUCT_WITH_PHOTOS } from './product-photos.constants'
import type { DescribedPhotoAnswer } from './photo-answers.types'
import type { ProductPhotosAnswer } from './product-photos.types'

function isProductAnswer(value: unknown): value is ProductPhotosAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

export async function findProductPhotos(
  app: INestApplication,
  cookie: string,
): Promise<DescribedPhotoAnswer[]> {
  const answer = await askAs(app, cookie, PRODUCT_WITH_PHOTOS)

  if (!isProductAnswer(answer)) throw new Error('No product in the answer')

  return answer.data.product.photos
}

export async function findProductPhotoId(
  app: INestApplication,
): Promise<string> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ id: string }>('select id from product_photos')

  return rows[0]?.id ?? ''
}
