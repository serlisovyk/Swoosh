import { Logger } from '@nestjs/common'
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { SITEVERIFY_URL } from '@/common/captcha'
import type { ProbeApp } from '@tests/support/probe/probe-app.types'
import { createProbeApp } from '@tests/support/probe/probe-app.utils'

const TOKEN_HEADER = { 'cf-turnstile-token': 'a-token' }

const REFUSED = {
  data: { subscribe: null },
  errors: [{ extensions: { code: 'CAPTCHA_FAILED' } }],
}

describe('captcha of the GraphQL API', () => {
  let probe: ProbeApp
  let cloudflare: jest.Mock<typeof fetch>

  async function subscribe(headers: object = TOKEN_HEADER): Promise<unknown> {
    const { text } = await probe.send(
      { query: 'mutation { subscribe }' },
      { headers: { 'content-type': 'application/json', ...headers } },
    )

    return JSON.parse(text)
  }

  beforeEach(async () => {
    const realFetch = globalThis.fetch

    cloudflare = jest.fn<typeof fetch>()

    jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation((input, init) =>
        input === SITEVERIFY_URL
          ? cloudflare(input, init)
          : realFetch(input, init),
      )

    probe = await createProbeApp()
  })

  afterEach(async () => {
    jest.restoreAllMocks()

    await probe.app.close()
  })

  test('lets a token Cloudflare accepts through', async () => {
    cloudflare.mockResolvedValue(Response.json({ success: true }))

    const body = await subscribe()

    expect(body).toEqual({ data: { subscribe: 'subscribed' } })

    const sent = new Request(SITEVERIFY_URL, cloudflare.mock.lastCall?.[1])

    expect(await sent.text()).toBe(
      'secret=1x0000000000000000000000000000000AA&response=a-token',
    )
  })

  test('waits for Cloudflare no longer than 5 seconds', async () => {
    const timeout = jest.spyOn(AbortSignal, 'timeout')

    cloudflare.mockResolvedValue(Response.json({ success: true }))

    await subscribe()

    const signal = cloudflare.mock.lastCall?.[1]?.signal

    expect(timeout).toHaveBeenCalledWith(5000)
    expect(signal).toBe(timeout.mock.results[0]?.value)
  })

  test('refuses a token Cloudflare does not accept', async () => {
    cloudflare.mockResolvedValue(Response.json({ success: false }))

    const body = await subscribe()

    expect(body).toMatchObject(REFUSED)
  })

  test('refuses a request without a token and asks nobody', async () => {
    const body = await subscribe({})

    expect(body).toMatchObject(REFUSED)
    expect(cloudflare).not.toHaveBeenCalled()
  })

  test('refuses and logs the reason when Cloudflare is out', async () => {
    const log = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {})

    cloudflare.mockRejectedValue(new TypeError('fetch failed'))

    const body = await subscribe()

    expect(body).toMatchObject({
      data: { subscribe: null },
      errors: [{ extensions: { code: 'INTERNAL' } }],
    })
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'fetch failed' }),
    )
  })
})
