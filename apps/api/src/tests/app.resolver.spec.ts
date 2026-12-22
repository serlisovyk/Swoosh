import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { createApp } from '../app.factory.js'

describe('AppResolver', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createApp({ logger: false })

    await app.listen(0, '127.0.0.1')
  })

  afterAll(async () => {
    await app.close()
  })

  test('answers the shop query', async () => {
    const response = await fetch(`${await app.getUrl()}/graphql`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: '{ shop { name } }' }),
    })

    expect(await response.json()).toEqual({
      data: { shop: { name: 'Swoosh Store' } },
    })
  })
})
