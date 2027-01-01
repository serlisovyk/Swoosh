import { EventEmitter, once } from 'node:events'
import { setImmediate } from 'node:timers/promises'
import { Body, Controller, Get, Logger, Module, Post } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { DrizzleQueryError } from 'drizzle-orm'
import { setupApp, setupLogger } from '@/shared/setup'

const ORIGIN = 'http://localhost:3100'
const CLIENT_ID = '3f0c1a52-9b7e-4c1d-8a43-2f5b6c7d8e9f'
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/
const JSON_HEADERS = { 'content-type': 'application/json' }

interface LogLine {
  message: string
  requestId?: string
}

function isLogLine(value: unknown): value is LogLine {
  return typeof value === 'object' && value !== null && 'message' in value
}

@Controller()
class ProbeController {
  private readonly logger = new Logger(ProbeController.name)

  @Get('ok')
  async answer(): Promise<object> {
    this.logger.log('before')

    await setImmediate()

    this.logger.log('after')

    return {}
  }

  @Post('quiet')
  stayQuiet(): object {
    return {}
  }

  @Post('echo')
  echo(@Body() body: object): object {
    this.logger.log('received', body)

    return {}
  }

  @Get('fail')
  fail(): never {
    const cause = Object.assign(new Error('refused'), { detail: 'HIDDEN-1' })
    const error = new Error('database is down', { cause })

    throw Object.assign(error, { params: 'HIDDEN-2' })
  }

  @Get('query')
  query(): never {
    throw new DrizzleQueryError('select $1', ['HIDDEN-4'], new Error('locked'))
  }

  @Get('report')
  report(): object {
    const error = Object.assign(new Error('timeout'), { body: 'HIDDEN-3' })

    this.logger.warn('save failed', { error })

    return {}
  }

  @Get('slow')
  wait(): Promise<object> {
    this.logger.log('waiting')

    return new Promise(() => {})
  }
}

@Module({ controllers: [ProbeController] })
class ProbeModule {}

describe('setupLogger', () => {
  let app: NestExpressApplication
  let url: string
  const written = new EventEmitter()
  let output = ''

  function capture(chunk: unknown): boolean {
    output += String(chunk)
    written.emit('write')

    return true
  }

  async function waitFor(text: string): Promise<void> {
    while (!output.includes(text)) {
      await once(written, 'write')
    }
  }

  function readLines(): LogLine[] {
    return output
      .split('\n')
      .filter((text) => text.startsWith('{'))
      .map((text): unknown => JSON.parse(text))
      .filter(isLogLine)
  }

  async function request(path: string, init: RequestInit = {}) {
    output = ''

    const response = await fetch(`${url}${path}`, init)
    const id = response.headers.get('x-request-id')

    await waitFor('request completed')

    return { response, id, lines: readLines() }
  }

  beforeAll(async () => {
    jest.spyOn(process.stdout, 'write').mockImplementation(capture)
    jest.spyOn(process.stderr, 'write').mockImplementation(capture)

    app = await NestFactory.create<NestExpressApplication>(ProbeModule, {
      bufferLogs: true,
    })

    setupLogger(app, { level: 'log', isDevelopment: false })
    setupApp(app, {
      allowedOrigins: [ORIGIN],
      isProduction: false,
      trustedProxies: 0,
    })

    await app.listen(0, '127.0.0.1')

    url = await app.getUrl()
  })

  afterAll(async () => {
    await app.close()

    jest.restoreAllMocks()
  })

  test('gives the answer and every line of a request one number', async () => {
    const { id, lines } = await request('/ok')

    expect(id).toMatch(UUID)
    expect(lines.map(({ message }) => message)).toEqual([
      'before',
      'after',
      'request completed',
    ])
    expect(lines.map(({ requestId }) => requestId)).toEqual([id, id, id])
  })

  test('keeps the number after the body is read', async () => {
    const { id, lines } = await request('/echo', {
      method: 'POST',
      headers: JSON_HEADERS,
      body: '{"name":"Ann"}',
    })

    expect(lines.map(({ requestId }) => requestId)).toEqual([id, id])
  })

  test('writes one line about a request', async () => {
    const { lines } = await request('/quiet?page=2', { method: 'POST' })

    expect(lines).toEqual([
      expect.objectContaining({
        level: 'log',
        context: 'HTTP',
        message: 'request completed',
        method: 'POST',
        path: '/quiet',
        statusCode: 201,
        durationMs: expect.any(Number),
      }),
    ])
  })

  test('keeps a UUID sent by the client', async () => {
    const { id } = await request('/ok', {
      headers: { 'x-request-id': CLIENT_ID },
    })

    expect(id).toBe(CLIENT_ID)
  })

  test.each([
    'abc',
    'a'.repeat(5000),
    '"}{"level":"fatal"',
    `${CLIENT_ID}, ${CLIENT_ID}`,
  ])('replaces the number "%.40s" of a client', async (sentId) => {
    const { id } = await request('/ok', {
      headers: { 'x-request-id': sentId },
    })

    expect(id).toMatch(UUID)
    expect(id).not.toBe(sentId)
  })

  test.each([
    ['a good request', '/quiet', '{"password":"SECRET"}'],
    ['an unknown path', '/missing', '{"token":"SECRET"}'],
    ['a broken body', '/quiet', '{"password":"SECRET",'],
    ['a too large body', '/quiet', `{"password":"${'SECRET'.repeat(20000)}"}`],
  ])('writes no secret of %s', async (_name, path, body) => {
    await request(`${path}?token=SECRET`, {
      method: 'POST',
      headers: {
        ...JSON_HEADERS,
        authorization: 'Bearer SECRET',
        cookie: 'session=SECRET',
      },
      body,
    })

    expect(output).toContain(path)
    expect(output).not.toContain('SECRET')
  })

  test('censors a logged object', async () => {
    await request('/echo', {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({
        name: 'Ann',
        Password: 'SECRET',
        variables: {
          input: { accessToken: 'SECRET', currentPassword: 'SECRET' },
        },
        sessions: [{ Cookie: 'SECRET', authorization: 'SECRET' }],
      }),
    })

    expect(output).toContain('Ann')
    expect(output).toContain('[REDACTED]')
    expect(output).not.toContain('SECRET')
  })

  test.each([
    ['/missing', 'warn'],
    ['/fail', 'error'],
  ])('marks the line of %s as %s', async (path, level) => {
    const { lines } = await request(path)

    expect(lines.at(-1)).toEqual(expect.objectContaining({ level, path }))
  })

  test('writes an error with its cause and without its data', async () => {
    const { id } = await request('/fail')

    const [line] = readLines()

    expect(line).toEqual(
      expect.objectContaining({ level: 'error', requestId: id }),
    )
    expect(output).toContain('database is down')
    expect(output).toContain('refused')
    expect(output).not.toContain('HIDDEN')
  })

  test('writes a failed query without its values', async () => {
    await request('/query')

    expect(output).toContain('Failed query: select $1')
    expect(output).toContain('locked')
    expect(output).not.toContain('HIDDEN')
  })

  test('drops the data of an error inside a logged object', async () => {
    await request('/report')

    expect(output).toContain('timeout')
    expect(output).not.toContain('HIDDEN')
  })

  test.each([
    [
      'a broken body',
      400,
      { method: 'POST', body: '{', headers: JSON_HEADERS },
    ],
    [
      'a too large body',
      413,
      {
        method: 'POST',
        body: `"${'a'.repeat(200000)}"`,
        headers: JSON_HEADERS,
      },
    ],
    [
      'a preflight request',
      204,
      {
        method: 'OPTIONS',
        headers: { origin: ORIGIN, 'access-control-request-method': 'POST' },
      },
    ],
  ])('logs %s with its number', async (_name, statusCode, init) => {
    const { id, lines } = await request('/quiet', init)

    expect(lines).toEqual([
      expect.objectContaining({ requestId: id, statusCode }),
    ])
  })

  test('says that the client left before the answer', async () => {
    output = ''

    const controller = new AbortController()
    const response = fetch(`${url}/slow`, { signal: controller.signal })

    await waitFor('waiting')

    controller.abort()

    await expect(response).rejects.toThrow('aborted')

    await waitFor('request aborted')

    const lines = readLines()

    expect(lines.at(-1)).toEqual(
      expect.objectContaining({
        level: 'warn',
        path: '/slow',
        requestId: lines[0]?.requestId,
      }),
    )
    expect(lines.at(-1)).not.toHaveProperty('statusCode')
  })
})
