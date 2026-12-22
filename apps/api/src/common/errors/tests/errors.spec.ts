import { Logger } from '@nestjs/common'
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { createProbeApp } from '../../../tests/probe/probe-app.utils.js'
import { PROBE_SECRET } from '../../../tests/probe/probe.constants.js'
import type { ProbeApp } from '../../../tests/probe/probe-app.types.js'

const RENAME = 'mutation ($input: ProbeInput!) { rename(input: $input) }'

describe('errors of the GraphQL API', () => {
  let probe: ProbeApp
  let log: jest.Spied<Logger['error']>

  async function ask(query: string, variables: object = {}) {
    const { status, text } = await probe.send({ query, variables })

    return { status, text, body: JSON.parse(text) as unknown }
  }

  beforeAll(async () => {
    probe = await createProbeApp()
  })

  beforeEach(() => {
    log = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    log.mockRestore()
  })

  afterAll(async () => {
    await probe.app.close()
  })

  test('passes a right input to the resolver', async () => {
    const { body } = await ask(RENAME, {
      input: { name: 'Air', size: 'LARGE' },
    })

    expect(body).toEqual({ data: { rename: 'Air large' } })
  })

  test('names each wrong field with a code', async () => {
    const { body } = await ask(RENAME, {
      input: {
        name: 'too long',
        items: [{ code: 'ok' }, { code: 'too long' }],
      },
    })

    expect(body).toMatchObject({
      errors: [
        {
          message: 'Validation failed',
          path: ['rename'],
          extensions: {
            code: 'VALIDATION_FAILED',
            fields: { name: 'TOO_LONG', 'items.1.code': 'TOO_LONG' },
          },
        },
      ],
    })
    expect(log).not.toHaveBeenCalled()
  })

  test.each([
    ['an unknown field', { name: 'Air', nam: 'Air' }, '"nam"'],
    ['a missing field', {}, '"name"'],
    ['a field of a wrong type', { name: 1 }, 'input.name'],
  ])('refuses an input with %s', async (_, input, mentioned) => {
    const { status, body } = await ask(RENAME, { input })

    expect(status).toBe(400)
    expect(body).toEqual({
      errors: [
        {
          message: expect.stringContaining(mentioned),
          locations: expect.any(Array),
          extensions: { code: 'BAD_REQUEST' },
        },
      ],
    })
    expect(log).not.toHaveBeenCalled()
  })

  test.each([
    '{ nod { name } }',
    'mutation { rename(input: { name: "Air", nam: "Air" }) }',
  ])('suggests no name for %s', async (query) => {
    const { status, text } = await ask(query)

    expect(status).toBe(400)
    expect(text).toContain('BAD_REQUEST')
    expect(text).not.toContain('Did you mean')
  })

  test('suggests no name for a variable either', async () => {
    const { text } = await ask(RENAME, { input: { name: 'Air', nam: 'Air' } })

    expect(text).not.toContain('Did you mean')
  })

  test.each([
    [400, 'BAD_REQUEST'],
    [401, 'UNAUTHORIZED'],
    [403, 'FORBIDDEN'],
    [404, 'NOT_FOUND'],
    [409, 'CONFLICT'],
    [418, 'BAD_REQUEST'],
    [429, 'TOO_MANY_REQUESTS'],
  ])('turns the status %i into %s', async (statusCode, code) => {
    const { status, body } = await ask(`{ fail(status: ${statusCode}) }`)

    expect(status).toBe(200)
    expect(body).toMatchObject({
      errors: [{ message: `Failed with ${statusCode}`, extensions: { code } }],
    })
    expect(log).not.toHaveBeenCalled()
  })

  test.each([
    ['an unknown exception', '{ crash }', PROBE_SECRET],
    ['one of a field resolver', '{ node { broken } }', PROBE_SECRET],
    ['a server status', '{ fail(status: 503) }', 'Failed with 503'],
  ])('hides %s and logs it once', async (_, query, message) => {
    const { text, body } = await ask(query)

    expect(body).toMatchObject({
      errors: [
        {
          message: 'Internal server error',
          extensions: { code: 'INTERNAL' },
        },
      ],
    })
    expect(text).not.toContain(message)
    expect(text).not.toContain('stack')
    expect(log.mock.calls).toEqual([[message, expect.stringContaining('at ')]])
  })

  test('leaves the errors of plain HTTP to Nest', async () => {
    const response = await fetch(new URL('/missing', probe.url))

    expect(await response.json()).toMatchObject({ statusCode: 404 })
  })
})
