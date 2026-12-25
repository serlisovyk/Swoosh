import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { createTestApp } from './app.utils'
import { resetDatabase } from './database.utils'

export async function createAppOnEmptyDatabase(): Promise<INestApplication> {
  const app = await createTestApp()

  await resetDatabase(app.get(DatabaseService))

  await app.close()

  return createTestApp()
}
