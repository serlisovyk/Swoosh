import { Module, type INestApplicationContext } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { afterEach, beforeEach, describe, expect, test } from '@jest/globals'
import { sql } from 'drizzle-orm'
import { DatabaseModule } from '../database.module.js'
import { DatabaseService } from '../database.service.js'
import { ConfigModule } from '../../config/index.js'

@Module({ imports: [ConfigModule, DatabaseModule] })
class DatabaseTestModule {}

describe('DatabaseModule', () => {
  let app: INestApplicationContext
  let database: DatabaseService

  beforeEach(async () => {
    app = await NestFactory.createApplicationContext(DatabaseTestModule, {
      logger: false,
    })

    database = app.get(DatabaseService)
  })

  afterEach(async () => {
    await app.close()
  })

  test('starts while the database is down and fails the query', async () => {
    await expect(database.db.execute(sql`select 1`)).rejects.toThrow(
      'Failed query',
    )
  })

  test('survives an error of an idle connection', () => {
    const error = new Error('terminating connection')

    expect(() => database.db.$client.emit('error', error)).not.toThrow()
  })

  test('ends the pool at shutdown', async () => {
    await app.close()

    expect(database.db.$client.ended).toBe(true)
  })
})
