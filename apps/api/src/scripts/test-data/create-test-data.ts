import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { eq } from 'drizzle-orm'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { DatabaseService } from '@/common/database'
import { pageTitles } from '@/modules/platform/page-titles/page-titles.tables'
import { DemoDataModule } from '../demo-data/demo-data.module'
import { describeError } from '../describe-error.utils'
import { seedDemoData } from '../demo-data/seed-demo-data'
import {
  findTestDataRefusal,
  recreateTestDatabase,
} from './test-database.utils'
import { drawTestPicture } from './test-picture.utils'
import { TEST_PAGE_TITLE, TEST_SHOP } from './test-shop.data'

const logger = new Logger('TestData')

async function createTestData(): Promise<void> {
  const {
    NODE_ENV: nodeEnv,
    DATABASE_URL: databaseUrl = '',
    S3_ENDPOINT: storageEndpoint,
    DEMO_PASSWORD: password,
  } = process.env

  const refusal = findTestDataRefusal({
    nodeEnv,
    databaseUrl,
    storageEndpoint,
  })

  if (refusal) throw new Error(`Refused: ${refusal}`)

  await recreateTestDatabase(databaseUrl)

  const app = await NestFactory.createApplicationContext(DemoDataModule, {
    logger: ['log', 'warn', 'error'],
  })

  try {
    const { db } = app.get(DatabaseService)

    await migrate(db, { migrationsFolder: 'drizzle' })

    const data = { ...TEST_SHOP, readPicture: drawTestPicture }

    await seedDemoData(app, data, password)

    await db
      .update(pageTitles)
      .set({ title: TEST_PAGE_TITLE.title })
      .where(eq(pageTitles.page, TEST_PAGE_TITLE.page))
  } finally {
    await app.close()
  }
}

void createTestData().catch((error: unknown) => {
  logger.error(describeError(error))

  process.exitCode = 1
})
