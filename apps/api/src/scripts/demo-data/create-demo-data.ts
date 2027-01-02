import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { UsersService } from '@/modules/identity/users'
import { describeError } from '../describe-error.utils'
import { DemoDataModule } from './demo-data.module'
import { requireAdmin } from './demo-admin.utils'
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

function requireLocalTarget(): void {
  const refusal = findRefusal({
    nodeEnv: process.env.NODE_ENV,
    databaseUrl: process.env.DATABASE_URL,
    storageEndpoint: process.env.S3_ENDPOINT,
  })

  if (refusal) throw new Error(`Refused: ${refusal}`)
}

async function createDemoData(): Promise<void> {
  const { DEMO_ADMIN_EMAIL: adminEmail, DEMO_PASSWORD: password } = process.env

  if (!adminEmail) requireLocalTarget()

  const app = await NestFactory.createApplicationContext(DemoDataModule, {
    logger: ['log', 'warn', 'error'],
  })

  try {
    const admin = { ...ADMIN }

    if (adminEmail) {
      await requireAdmin(app.get(UsersService), adminEmail)

      admin.email = adminEmail
    }

    logger.log('Downloading the photos that are missing')

    await downloadPhotos(Object.values(PRODUCT_PHOTOS).flat(), PHOTO_FOLDER)

    const data = {
      categories: CATEGORIES,
      articles: ARTICLES,
      admin,
      customer: CUSTOMER,
      reviewers: REVIEWERS,
      reviews: REVIEWS,
      pendingReviews: PENDING_REVIEWS,
      customerCompletedProducts: CUSTOMER_COMPLETED_PRODUCTS,
      customerOpenProducts: CUSTOMER_OPEN_PRODUCTS,
      promoCode: PROMO_CODE,
      readPicture: readDownloadedPhoto,
    }

    await seedDemoData(app, data, password)
  } finally {
    await app.close()
  }
}

void createDemoData().catch((error: unknown) => {
  logger.error(describeError(error))

  process.exitCode = 1
})
