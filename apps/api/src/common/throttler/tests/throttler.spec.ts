import { Logger } from '@nestjs/common'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import type { ProbeApp } from '@/tests/probe/probe-app.types'
import { createProbeApp } from '@/tests/probe/probe-app.utils'

const GUESS = 'mutation { guess }'

function repeat(field: string, count: number): string {
  return Array.from(
    { length: count },
    (_, index) => `a${index}: ${field}`,
  ).join(' ')
}

describe('rate limits of the GraphQL API', () => {
  let probe: ProbeApp
  let log: jest.Spied<Logger['error']>

  async function ask(query: string): Promise<unknown> {
    const { text } = await probe.send({ query })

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

  test('lets the address through after the wait', async () => {
    await ask(`mutation { ${repeat('guess', 3)} }`)

    const later = Date.now() + 300_000

    jest.spyOn(Date, 'now').mockReturnValue(later)

    const body = await ask(GUESS)

    expect(body).toEqual({ data: { guess: 'guess' } })
  })
})
