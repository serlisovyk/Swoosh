import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import { createProbeApp } from '../../../tests/probe/probe-app.utils.js'
import type { ProbeApp } from '../../../tests/probe/probe-app.types.js'

describe('getGraphqlConfig', () => {
  let probe: ProbeApp

  beforeAll(async () => {
    probe = await createProbeApp()
  })

  afterAll(async () => {
    await probe.app.close()
  })

  test('answers a query of 600 fields', async () => {
    const query = `{ ${'__typename '.repeat(600)} }`

    const { status, text } = await probe.send({ query })

    expect(status).toBe(200)
    expect(text).not.toContain('errors')
  })

  test('refuses a query of more than 1000 tokens', async () => {
    const query = `{ ${'__typename '.repeat(999)} }`

    const { status, text } = await probe.send({ query })

    expect(status).toBe(400)
    expect(text).toContain('tokens')
    expect(text).toContain('BAD_REQUEST')
  })

  test('refuses a batch of operations', async () => {
    const { status, text } = await probe.send([{ query: '{ __typename }' }])

    expect(status).toBe(400)
    expect(text).toContain('BAD_REQUEST')
  })

  test('refuses a body over 100 kB', async () => {
    const { status } = await probe.send({ query: ' '.repeat(110_000) })

    expect(status).toBe(413)
  })

  test.each([
    'application/x-www-form-urlencoded',
    'multipart/form-data; boundary=probe',
    'text/plain',
  ])('refuses a mutation sent as %s', async (contentType) => {
    const query = 'mutation { rename(input: { name: "Air" }) }'

    const { status, text } = await probe.send(null, {
      headers: { 'content-type': contentType },
      body: new URLSearchParams({ query }).toString(),
    })

    expect(status).toBe(400)
    expect(text).toContain('BAD_REQUEST')
    expect(text).not.toContain('"data"')
  })

  test('refuses a GET query without a preflight header', async () => {
    const response = await fetch(`${probe.url}?query=%7B__typename%7D`)

    expect(response.status).toBe(400)
  })

  test('refuses a GET mutation even with one', async () => {
    const query = encodeURIComponent(
      'mutation { rename(input: { name: "Air" }) }',
    )

    const response = await fetch(`${probe.url}?query=${query}`, {
      headers: { 'apollo-require-preflight': '1' },
    })

    expect(response.status).toBe(405)
  })

  describe.each([
    ['development', false, 200, true],
    ['production', true, 400, false],
  ])('in %s', (_, isProduction, status, isOpen) => {
    let app: ProbeApp

    beforeAll(async () => {
      app = await createProbeApp(isProduction)
    })

    afterAll(async () => {
      await app.app.close()
    })

    test('answers introspection', async () => {
      const answer = await app.send({
        query: '{ __schema { queryType { name } } }',
      })

      expect(answer.status).toBe(status)
      expect(answer.text.includes('"queryType"')).toBe(isOpen)
    })

    test('serves the sandbox', async () => {
      const response = await fetch(app.url, {
        headers: { accept: 'text/html' },
      })

      const page = await response.text()

      expect(page.includes('GraphiQL')).toBe(isOpen)
    })
  })
})
