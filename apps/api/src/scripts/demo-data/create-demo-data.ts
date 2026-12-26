import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DrizzleQueryError } from 'drizzle-orm'
import { ValidationException } from '@/common/validation'
import { DemoDataModule } from './demo-data.module'
import { findRefusal } from './demo-guard.utils'
import { downloadPhotos, readDownloadedPhoto } from './download-photos.utils'
import { PHOTO_FOLDER } from './demo-data.constants'
import {
  ADMIN,
  ARTICLES,
  CATEGORIES,
  CUSTOMER,
  CUSTOMER_COMPLETED_PRODUCTS,
  CUSTOMER_OPEN_PRODUCTS,
  PENDING_REVIEWS,
  PRODUCT_PHOTOS,
  PROMO_CODE,
  REVIEWERS,
  REVIEWS,
} from './data'
import { seedDemoData } from './seed-demo-data'

const logger = new Logger('DemoData')

async function createDemoData(): Promise<void> {
  const refusal = findRefusal({
    nodeEnv: process.env.NODE_ENV,
    databaseUrl: process.env.DATABASE_URL,
    storageEndpoint: process.env.S3_ENDPOINT,
  })

  if (refusal) throw new Error(`Refused: ${refusal}`)

  logger.log('Downloading the photos that are missing')

  await downloadPhotos(Object.values(PRODUCT_PHOTOS).flat(), PHOTO_FOLDER)

  const app = await NestFactory.createApplicationContext(DemoDataModule, {
    logger: ['log', 'warn', 'error'],
  })

  try {
    const data = {
      categories: CATEGORIES,
      articles: ARTICLES,
      admin: ADMIN,
      customer: CUSTOMER,
      reviewers: REVIEWERS,
      reviews: REVIEWS,
      pendingReviews: PENDING_REVIEWS,
      customerCompletedProducts: CUSTOMER_COMPLETED_PRODUCTS,
      customerOpenProducts: CUSTOMER_OPEN_PRODUCTS,
      promoCode: PROMO_CODE,
      readPicture: readDownloadedPhoto,
    }

    await seedDemoData(app, data, process.env.DEMO_PASSWORD)
  } finally {
    await app.close()
  }
}

function describeError(error: unknown): string {
  if (error instanceof ValidationException) return JSON.stringify(error.fields)

  if (error instanceof DrizzleQueryError) return String(error.cause)

  return String(error)
}

void createDemoData().catch((error: unknown) => {
  logger.error(describeError(error))

  process.exitCode = 1
})
