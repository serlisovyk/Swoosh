import { randomUUID } from 'node:crypto'
import type { INestApplication } from '@nestjs/common'
import { IMAGE_TYPE } from '@swoosh/shared'
import { DatabaseService } from '@/common/database'
import { askAs, registerCustomer } from './account.utils'
import { createCameraPicture } from './image.utils'
import { findId } from './products.utils'
import { putFile } from './storage.utils'
import {
  CREATE_REVIEW,
  CREATE_REVIEW_UPLOAD,
  FINISH_REVIEW_UPLOAD,
  REVIEW,
} from './reviews.constants'
import type { CreateReviewUploadAnswer } from './reviews.types'

export async function insertOrder(
  app: INestApplication,
  email: string,
  productId: string,
  status = 'COMPLETED',
): Promise<void> {
  const { db } = app.get(DatabaseService)

  await db.$client.query(
    `with placed as (
       insert into orders (request_id, access_token, user_id, status,
         payment_method, delivery_method, first_name, last_name, email, phone,
         promo_discount, delivery_price)
       select $1, $2, id, $3, 'CASH', 'PICKUP', 'Jane', 'Doe', email,
         '12025550123', 0, 0
       from users where email = $4
       returning id
     )
     insert into order_items (order_id, position, product_id, name, slug, color,
       size, price, quantity)
     select id, 0, $5, 'Air Max', 'air-max', 'White', 42, 100, 1 from placed`,
    [randomUUID(), randomUUID(), status, email, productId],
  )
}

export async function registerBuyer(
  app: INestApplication,
  email: string,
  name: string | null = null,
): Promise<string> {
  const cookie = await registerCustomer(app, email, 'secret123')

  await app
    .get(DatabaseService)
    .db.$client.query('update users set name = $1 where email = $2', [
      name,
      email,
    ])

  return cookie
}

export async function createReview(
  app: INestApplication,
  cookie: string,
  productId: string,
  changes: object = {},
): Promise<string> {
  const input = { ...REVIEW, productId, ...changes }

  await askAs(app, cookie, CREATE_REVIEW, { input })

  return findId(
    app,
    'select id from reviews where product_id = $1 order by created_at desc limit 1',
    productId,
  )
}

function isUploadAnswer(value: unknown): value is CreateReviewUploadAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

export async function sendReviewPhoto(
  app: INestApplication,
  cookie: string,
  productId: string,
  bytes?: Buffer,
): Promise<string> {
  const picture = bytes ?? (await createCameraPicture(800, 400))
  const contentType = bytes ? IMAGE_TYPE.PNG : IMAGE_TYPE.JPEG
  const input = { productId, contentType, size: picture.length }

  const answer = await askAs(app, cookie, CREATE_REVIEW_UPLOAD, { input })

  if (!isUploadAnswer(answer)) throw new Error('No upload in the answer')

  const { id, url } = answer.data.createReviewUpload

  await putFile(url, Uint8Array.from(picture), contentType)
  await askAs(app, cookie, FINISH_REVIEW_UPLOAD, { id })

  return id
}

export async function findReviewVersion(
  app: INestApplication,
): Promise<number> {
  const { rows } = await app
    .get(DatabaseService)
    .db.$client.query<{ version: number }>('select version from reviews')

  return rows[0]?.version ?? 0
}

export async function moderateReview(
  app: INestApplication,
  cookie: string,
  query: string,
  id: string,
): Promise<unknown> {
  const input = { version: await findReviewVersion(app) }

  return askAs(app, cookie, query, { id, input })
}
