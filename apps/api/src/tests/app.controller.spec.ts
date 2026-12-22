import type { INestApplication } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { AppModule } from '../app.module.js'

describe('GET /', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await NestFactory.create(AppModule, { logger: false })

    await app.listen(0, '127.0.0.1')
  })

  afterAll(async () => {
    await app.close()
  })

  test('answers with the shop name', async () => {
    const response = await fetch(await app.getUrl())

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ name: 'Swoosh Store' })
  })
})
