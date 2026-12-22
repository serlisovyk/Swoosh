import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { createTestApp, sendQuery } from './utils/app.utils'

describe('AppResolver', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  test('answers the shop query', async () => {
    expect(await sendQuery(app, '{ shop { name } }')).toEqual({
      data: { shop: { name: 'Swoosh Store' } },
    })
  })
})
