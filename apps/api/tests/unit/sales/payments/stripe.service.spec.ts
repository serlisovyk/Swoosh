import { once } from 'node:events'
import { createServer } from 'node:http'
import { ConfigService } from '@nestjs/config'
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals'
import type { AppEnv } from '@/common/config'
import { StripeService } from '@/modules/sales/payments'

describe('StripeService', () => {
  const asked: string[] = []

  const server = createServer(({ method, url }, response) => {
    asked.push(`${method} ${url}`)
    response.setHeader('content-type', 'application/json')
    response.end(JSON.stringify({ id: 'cs_test_1', status: 'open' }))
  })

  beforeAll(async () => {
    server.listen(0, '127.0.0.1')

    await once(server, 'listening')
  })

  afterAll(() => void server.close())

  test('asks Stripe at the address of the settings', async () => {
    const address = server.address()

    if (!address || typeof address === 'string') throw new Error('No port')

    const stripeService = new StripeService(
      new ConfigService<AppEnv, true>({
        payments: {
          secretKey: 'sk_test_fake',
          webhookSecret: 'whsec_fake',
          apiUrl: `http://127.0.0.1:${address.port}`,
        },
      }),
    )

    const session = await stripeService.retrieveSession('cs_test_1')

    expect(session.status).toBe('open')
    expect(asked).toEqual(['GET /v1/checkout/sessions/cs_test_1'])
  })

  test('rejects a call when there are no keys', async () => {
    const stripeService = new StripeService(new ConfigService<AppEnv, true>({}))

    const call = stripeService.retrieveSession('cs_test_1')

    await expect(call).rejects.toThrow('Online payment is not set up')
  })
})
