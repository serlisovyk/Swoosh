import type { INestApplicationContext } from '@nestjs/common'
import { IMAGE_TYPE } from '@swoosh/shared'
import { ProductsService } from '@/modules/catalog/products'
import { ReviewsService } from '@/modules/catalog/reviews'
import type { User } from '@/modules/identity/users'
import { putPhoto } from './seed.utils'
import { drawTestPicture } from './test-picture.utils'
import type { TestAccounts, TestShop } from './test-data.types'
import { placeCompletedOrder } from './orders.seed'

async function uploadReviewPhoto(
  app: INestApplicationContext,
  user: User,
  productId: string,
): Promise<string> {
  const reviews = app.get(ReviewsService)
  const body = await drawTestPicture()

  const upload = await reviews.createUpload(user, {
    productId,
    contentType: IMAGE_TYPE.JPEG,
    size: body.byteLength,
  })

  await putPhoto(upload, body)
  await reviews.finishUpload(user.id, upload.id)

  return upload.id
}

export async function seedReviews(
  app: INestApplicationContext,
  { reviewer: person, reviews: seeds }: TestShop,
  { admin, reviewer: user }: TestAccounts,
): Promise<void> {
  const reviews = await Promise.all(
    seeds.map(async ({ productSlug, rating, text }) => {
      const product = await app.get(ProductsService).findBySlug(productSlug)

      return { product, rating, text }
    }),
  )

  const products = reviews.map(({ product }) => product)

  await placeCompletedOrder(app, { user, person, products, author: admin })

  for (const { product, rating, text } of reviews) {
    const photoId = await uploadReviewPhoto(app, user, product.id)
    const input = { productId: product.id, rating, text, photoIds: [photoId] }

    await app.get(ReviewsService).create(user, input)
  }
}
