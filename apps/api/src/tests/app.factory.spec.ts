import type { INestApplication } from '@nestjs/common'
import { afterEach, beforeEach, describe, expect, test } from '@jest/globals'
import { createApp } from '../app.factory.js'

describe('createApp', () => {
  let app: INestApplication
  let signalListeners: number

  beforeEach(async () => {
    signalListeners = process.listenerCount('SIGTERM')

    app = await createApp({ logger: false })

    await app.listen(0, '127.0.0.1')
  })

  afterEach(async () => {
    await app.close()
  })

  test.each([
    ['http://localhost:3100', 'http://localhost:3100'],
    ['http://localhost:5200', 'http://localhost:5200'],
    ['https://evil.example', null],
  ])('answers the origin %s with %s', async (origin, allowedOrigin) => {
    const response = await fetch(await app.getUrl(), { headers: { origin } })

    expect(response.headers.get('access-control-allow-origin')).toBe(
      allowedOrigin,
    )
  })

  test('listens to the stop signal', () => {
    expect(process.listenerCount('SIGTERM')).toBe(signalListeners + 1)
  })
})
