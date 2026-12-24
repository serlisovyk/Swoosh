import { Logger, type INestApplication } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { GENERAL_LIMIT } from '@/common/throttler/throttler.constants'
import { SystemRepository } from '@/modules/platform/system/system.repository'
import { createTestApp, sendQuery } from '@tests/support/utils/app.utils'

let app: INestApplication

beforeAll(async () => {
  app = await createTestApp()
})

afterAll(async () => {
  await app.close()
})

async function getHealth(): Promise<Response> {
  return fetch(`${await app.getUrl()}/health`)
}

describe('system query', () => {
  test('reports the version and a working database', async () => {
    const query = '{ system { version isDatabaseAvailable } }'

    expect(await sendQuery(app, query)).toEqual({
      data: { system: { version: 'v1', isDatabaseAvailable: true } },
    })
  })
})

describe('GET /', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('greets with the version without asking the database', async () => {
    const check = jest.spyOn(SystemRepository.prototype, 'isDatabaseAvailable')

    const response = await fetch(await app.getUrl())

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      message: 'Welcome to the Swoosh API',
      version: 'v1',
    })
    expect(check).not.toHaveBeenCalled()
  })

  test('is not counted by the general limit', async () => {
    const url = await app.getUrl()
    const calls = Array.from({ length: GENERAL_LIMIT.limit + 1 }, () =>
      fetch(url),
    )

    const responses = await Promise.all(calls)

    const statuses = new Set(responses.map(({ status }) => status))

    expect([...statuses]).toEqual([200])
  })
})

describe('GET /health', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('answers 200 with nothing while the database answers', async () => {
    const response = await getHealth()

    expect(response.status).toBe(200)
    expect(await response.text()).toBe('')
  })

  test('is not counted by the general limit', async () => {
    const calls = Array.from({ length: GENERAL_LIMIT.limit + 1 }, getHealth)

    const responses = await Promise.all(calls)

    const statuses = new Set(responses.map(({ status }) => status))

    expect([...statuses]).toEqual([200])
  })

  test('answers 503 without details when the database does not', async () => {
    jest.spyOn(Logger.prototype, 'warn').mockReturnValue()
    jest
      .spyOn(SystemRepository.prototype, 'isDatabaseAvailable')
      .mockResolvedValue(false)

    const response = await getHealth()

    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      statusCode: 503,
      message: 'Service Unavailable',
    })
  })
})
