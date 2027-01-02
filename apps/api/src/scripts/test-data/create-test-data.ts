import { Logger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { DatabaseService } from '@/common/database'
import { PageTitlesService } from '@/modules/platform/page-titles'
import { describeError } from '../describe-error.utils'
import { TestDataModule } from './test-data.module'
import {
  findTestDataRefusal,
  recreateTestDatabase,
} from './test-database.utils'
import { drawTestPicture } from './test-picture.utils'
import { seedTestData } from './seed-test-data'
import { TEST_PAGE_TITLE, TEST_SHOP } from './test-shop.data'

const logger = new Logger('TestData')

async function createTestData(): Promise<void> {
  const {
    NODE_ENV: nodeEnv,
    DATABASE_URL: databaseUrl = '',
    S3_ENDPOINT: storageEndpoint,
    TEST_PASSWORD: password,
  } = process.env

  const refusal = findTestDataRefusal({
    nodeEnv,
    databaseUrl,
    storageEndpoint,
  })

  if (refusal) throw new Error(`Refused: ${refusal}`)

  await recreateTestDatabase(databaseUrl)

  const app = await NestFactory.createApplicationContext(TestDataModule, {
    logger: ['log', 'warn', 'error'],
  })

  try {
    const { db } = app.get(DatabaseService)

    await migrate(db, { migrationsFolder: 'drizzle' })

    const data = { ...TEST_SHOP, readPicture: drawTestPicture }

    await seedTestData(app, data, password)

    await app.get(PageTitlesService).updatePageTitle(TEST_PAGE_TITLE, null)
  } finally {
    await app.close()
  }
}

void createTestData().catch((error: unknown) => {
  logger.error(describeError(error))

  process.exitCode = 1
})
