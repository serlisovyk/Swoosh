import { jest } from '@jest/globals'
import { SITEVERIFY_URL } from '@/common/captcha'

export function acceptCaptcha(): void {
  const realFetch = globalThis.fetch

  jest.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    if (input !== SITEVERIFY_URL) return realFetch(input, init)

    return Promise.resolve(Response.json({ success: true }))
  })
}
