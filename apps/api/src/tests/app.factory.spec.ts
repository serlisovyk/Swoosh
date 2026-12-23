import type { INestApplication } from '@nestjs/common'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { JobsService } from '@/common/jobs'
import { createApp } from '../app.factory'

const JSON_HEADERS = { 'content-type': 'application/json' }

const PREFLIGHT = {
  method: 'OPTIONS',
  headers: {
    origin: 'http://localhost:3100',
    'access-control-request-method': 'POST',
  },
}

describe('createApp', () => {
  let app: INestApplication
  let url: string
  let signalListeners: number

  beforeEach(async () => {
    signalListeners = process.listenerCount('SIGTERM')

    jest
      .spyOn(JobsService.prototype, 'onApplicationBootstrap')
      .mockResolvedValue()

    app = await createApp({ logger: false })

    await app.listen(0, '127.0.0.1')

    url = `${await app.getUrl()}/graphql`
  })

  afterEach(async () => {
    await app.close()

    jest.restoreAllMocks()
  })

  test.each([
    ['http://localhost:3100', 'http://localhost:3100'],
    ['http://localhost:5200', 'http://localhost:5200'],
    ['https://evil.example', null],
  ])('answers the origin %s with %s', async (origin, allowedOrigin) => {
    const response = await fetch(url, { headers: { origin } })

    expect(response.headers.get('access-control-allow-origin')).toBe(
      allowedOrigin,
    )
  })

  test.each([
    [
      'a good request',
      200,
      {
        method: 'POST',
        body: '{"query":"{ __typename }"}',
        headers: JSON_HEADERS,
      },
    ],
    [
      'a broken body',
      400,
      { method: 'POST', body: '{', headers: JSON_HEADERS },
    ],
    ['a preflight request', 204, PREFLIGHT],
  ])('gives %s a number', async (_name, status, init) => {
    const response = await fetch(url, init)

    expect(response.status).toBe(status)
    expect(response.headers.get('x-request-id')).toBeTruthy()
  })

  test('limits the calls of an operation', async () => {
    const response = await fetch(url, {
      method: 'POST',
      body: '{"query":"{ system { version } }"}',
      headers: JSON_HEADERS,
    })

    expect(response.headers.get('x-ratelimit-limit')).toBe('60')
  })

  test('listens to the stop signal', () => {
    expect(process.listenerCount('SIGTERM')).toBe(signalListeners + 1)
  })
})
