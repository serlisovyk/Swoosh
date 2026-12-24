import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { DatabaseService } from '@/common/database'
import { createTestApp } from '@tests/support/utils/app.utils'
import { resetDatabase } from '@tests/support/utils/database.utils'

describe('resetDatabase', () => {
  let app: INestApplication
  let database: DatabaseService

  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(DatabaseService)
  })

  afterAll(async () => {
    await app.close()
  })

  test('removes what a test left and applies the migrations', async () => {
    await database.db.$client.query('create table leftovers (id int)')

    await resetDatabase(database)

    const { rows } = await database.db.$client.query<{
      leftovers: string | null
      hasMigrations: boolean
    }>(`
      select to_regclass('leftovers') as leftovers,
        exists (select from drizzle.__drizzle_migrations) as "hasMigrations"
    `)

    expect(rows).toEqual([{ leftovers: null, hasMigrations: true }])
  })
})
