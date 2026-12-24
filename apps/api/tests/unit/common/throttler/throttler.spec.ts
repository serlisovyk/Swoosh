import { Logger } from '@nestjs/common'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import type { ProbeApp } from '@tests/support/probe/probe-app.types'
import { createProbeApp } from '@tests/support/probe/probe-app.utils'

const GUESS = 'mutation { guess }'

const WEB_SERVER = {
  'x-web-server-secret': process.env.WEB_SERVER_SECRET,
}

function repeat(field: string, count: number): string {
  return Array.from(
    { length: count },
    (_, index) => `a${index}: ${field}`,
  ).join(' ')
}

describe('rate limits of the GraphQL API', () => {
  let probe: ProbeApp
  let log: jest.Spied<Logger['error']>

  async function ask(query: string, headers: object = {}): Promise<unknown> {
    const { text } = await probe.send(
      { query },
      { headers: { 'content-type': 'application/json', ...headers } },
    )

    return JSON.parse(text)
  }

  beforeEach(async () => {
    log = jest.spyOn(Logger.prototype, 'error')
    probe = await createProbeApp()
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await probe.app.close()
  })

  test('lets an address call an operation 60 times a minute', async () => {
    const allowed = await ask(`{ ${repeat('node { name }', 60)} }`)
    const refused = await ask('{ node { name } }')

    expect(allowed).not.toHaveProperty('errors')
    expect(refused).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 60 } }],
    })
  })

  test('tells how long to wait over the own limit of an operation', async () => {
    await ask(GUESS)
    await ask(GUESS)

    const body = await ask(GUESS)

    expect(body).toEqual({
      data: { guess: null },
      errors: [
        {
          message: 'Too many requests',
          locations: expect.any(Array),
          path: ['guess'],
          extensions: { code: 'TOO_MANY_REQUESTS', retryAfter: 300 },
        },
      ],
    })
    expect(log).not.toHaveBeenCalled()
  })

  test('counts every alias of one request', async () => {
    const body = await ask(`mutation { ${repeat('guess', 4)} }`)

    expect(body).toMatchObject({
      data: { a0: 'guess', a1: 'guess', a2: null, a3: null },
      errors: [{ path: ['a2'] }, { path: ['a3'] }],
    })
  })

  test('counts each operation apart', async () => {
    await ask(`mutation { ${repeat('guess', 3)} }`)

    const body = await ask('{ node { name } }')

    expect(body).toEqual({ data: { node: { name: 'node' } } })
  })

  test('does not take an address from a header of the client', async () => {
    await ask(GUESS, { 'x-forwarded-for': '203.0.113.1' })
    await ask(GUESS, { 'x-forwarded-for': '203.0.113.2' })

    const body = await ask(GUESS, { 'x-forwarded-for': '203.0.113.3' })

    expect(body).toMatchObject({ data: { guess: null } })
  })

  test('counts the address the trusted proxy saw', async () => {
    await probe.app.close()

    probe = await createProbeApp(false, 1)

    await ask(`mutation { ${repeat('guess', 2)} }`, {
      'x-forwarded-for': '203.0.113.1',
    })

    const sameClient = await ask(GUESS, {
      'x-forwarded-for': '198.51.100.7, 203.0.113.1',
    })
    const otherClient = await ask(GUESS, {
      'x-forwarded-for': '203.0.113.2',
    })

    expect(sameClient).toMatchObject({ data: { guess: null } })
    expect(otherClient).toEqual({ data: { guess: 'guess' } })
  })

  test('does not count the calls of the server of the storefront', async () => {
    const counted = await ask(`{ ${repeat('node { name }', 100)} }`, WEB_SERVER)
    const visitor = await ask(`{ ${repeat('node { name }', 60)} }`)

    expect(counted).not.toHaveProperty('errors')
    expect(visitor).not.toHaveProperty('errors')
  })

  test('holds the own limit of an operation for that server', async () => {
    const body = await ask(`mutation { ${repeat('guess', 3)} }`, WEB_SERVER)

    expect(body).toMatchObject({
      data: { a0: 'guess', a1: 'guess', a2: null },
      errors: [{ path: ['a2'] }],
    })
  })

  test('asks that server for the captcha too', async () => {
    const body = await ask('mutation { subscribe }', WEB_SERVER)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'CAPTCHA_FAILED' } }],
    })
  })

  test('counts the calls with another secret', async () => {
    const headers = { 'x-web-server-secret': 'another-secret' }

    await ask(`{ ${repeat('node { name }', 60)} }`, headers)

    const body = await ask('{ node { name } }', headers)

    expect(body).toMatchObject({
      errors: [{ extensions: { code: 'TOO_MANY_REQUESTS' } }],
    })
  })

  test('lets the address through after the wait', async () => {
    await ask(`mutation { ${repeat('guess', 3)} }`)

    const later = Date.now() + 300_000

    jest.spyOn(Date, 'now').mockReturnValue(later)

    const body = await ask(GUESS)

    expect(body).toEqual({ data: { guess: 'guess' } })
  })
})
