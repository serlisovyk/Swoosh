import { ConfigService } from '@nestjs/config'
import { beforeEach, describe, expect, test } from '@jest/globals'
import { sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database/database.service'

const CLOSED_PORT_URL = 'postgresql://swoosh:swoosh@127.0.0.1:1/swoosh'

describe('DatabaseService', () => {
  let database: DatabaseService

  beforeEach(() => {
    database = new DatabaseService(
      new ConfigService({ database: { url: CLOSED_PORT_URL } }),
    )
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
    await database.onApplicationShutdown()

    expect(database.db.$client.ended).toBe(true)
  })
})
