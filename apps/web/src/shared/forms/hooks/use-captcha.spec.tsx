import {
  afterEach,
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'
import { cleanup, render, renderHook } from '@testing-library/react'
import { mockTurnstile } from '@/tests/utils'
import type { SendWithToken } from '../types'

const { getResponse, reset } = mockTurnstile()

const { Captcha } = await import('../components/captcha')
const { useCaptcha } = await import('./use-captcha')

const REFUSAL = { code: 'CAPTCHA_FAILED', message: 'Refused.' } as const

function renderCaptcha() {
  const { result } = renderHook(useCaptcha)
  const { captchaRef, sendWithCaptcha } = result.current

  render(<Captcha ref={captchaRef} />)

  return { send: jest.fn<SendWithToken>(), sendWithCaptcha }
}

describe('useCaptcha', () => {
  beforeEach(() => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      NEXT_PUBLIC_API_URL: 'http://localhost:4100',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    })
  })

  afterEach(() => {
    cleanup()
    reset.mockClear()
    jest.restoreAllMocks()
  })

  test('sends the token of the widget', async () => {
    const { send, sendWithCaptcha } = renderCaptcha()

    const failure = await sendWithCaptcha(send)

    expect(failure).toBeUndefined()
    expect(send.mock.calls).toEqual([['token-1']])
    expect(reset).not.toHaveBeenCalled()
  })

  test('sends nothing before the check has passed', async () => {
    const { send, sendWithCaptcha } = renderCaptcha()
    getResponse.mockReturnValueOnce(undefined)

    const failure = await sendWithCaptcha(send)

    expect(failure?.message).toContain('has not passed yet')
    expect(send).not.toHaveBeenCalled()
  })

  test('takes a new token after a refusal', async () => {
    const { send, sendWithCaptcha } = renderCaptcha()
    send.mockResolvedValue(REFUSAL)

    const failure = await sendWithCaptcha(send)

    expect(failure).toBe(REFUSAL)
    expect(reset).toHaveBeenCalledTimes(1)
  })
})
