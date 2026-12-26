import { Module } from '@nestjs/common'
import { NestApplicationContext, NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { setupApp } from '@/shared/setup'

const WEB_ORIGIN = 'http://localhost:3100'
const ADMIN_ORIGIN = 'http://localhost:5200'
const ALLOW_ORIGIN = 'access-control-allow-origin'

@Module({})
class EmptyModule {}

describe('setupApp', () => {
  let app: NestExpressApplication

  async function request(
    init: RequestInit = {},
    isProduction = false,
  ): Promise<Headers> {
    app = await NestFactory.create<NestExpressApplication>(EmptyModule, {
      logger: false,
    })

    setupApp(app, {
      allowedOrigins: [WEB_ORIGIN, ADMIN_ORIGIN],
      isProduction,
      trustedProxies: 0,
    })

    await app.listen(0, '127.0.0.1')

    const { headers } = await fetch(await app.getUrl(), init)

    return headers
  }

  afterEach(() => app.close())

  test.each([WEB_ORIGIN, ADMIN_ORIGIN])(
    'lets %s read answers',
    async (origin) => {
      const headers = await request({ headers: { origin } })

      expect(headers.get(ALLOW_ORIGIN)).toBe(origin)
      expect(headers.get('access-control-allow-credentials')).toBe('true')
    },
  )

  test.each(['https://evil.example', `${WEB_ORIGIN}.evil.example`, 'null'])(
    'does not let %s read answers',
    async (origin) => {
      const headers = await request({ headers: { origin } })

      expect(headers.get(ALLOW_ORIGIN)).toBeNull()
    },
  )

  test('refuses a preflight request of a foreign origin', async () => {
    const headers = await request({
      method: 'OPTIONS',
      headers: {
        origin: 'https://evil.example',
        'access-control-request-method': 'POST',
      },
    })

    expect(headers.get(ALLOW_ORIGIN)).toBeNull()
  })

  test('lets a page read the number of a request', async () => {
    const headers = await request({ headers: { origin: WEB_ORIGIN } })

    expect(headers.get('access-control-expose-headers')).toBe('X-Request-Id')
  })

  test('exits after a signal to stop, also when something still waits', async () => {
    const enable = jest.spyOn(
      NestApplicationContext.prototype,
      'enableShutdownHooks',
    )
    app = await NestFactory.create<NestExpressApplication>(EmptyModule, {
      logger: false,
    })

    setupApp(app, {
      allowedOrigins: [WEB_ORIGIN],
      isProduction: false,
      trustedProxies: 0,
    })

    expect(enable).toHaveBeenCalledWith([], { useProcessExit: true })
  })

  test('sets the security headers', async () => {
    const headers = await request()

    expect(headers.get('x-content-type-options')).toBe('nosniff')
    expect(headers.get('x-powered-by')).toBeNull()
    expect(headers.get('strict-transport-security')).toBeNull()
  })

  test('lets the sandbox load its scripts in development', async () => {
    const headers = await request()

    expect(headers.get('content-security-policy')).toBeNull()
  })

  test('requires HTTPS and limits the scripts in production', async () => {
    const headers = await request({}, true)

    expect(headers.get('strict-transport-security')).toContain('max-age=')
    expect(headers.get('content-security-policy')).toContain(
      "script-src 'self'",
    )
  })
})
