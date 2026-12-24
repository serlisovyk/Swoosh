import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'

describe('system query', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.close()
  })

  test('reports the version and a working database', async () => {
    const query = '{ system { version isDatabaseAvailable } }'

    expect(await sendQuery(app, query)).toEqual({
      data: { system: { version: 'v1', isDatabaseAvailable: true } },
    })
  })
})
