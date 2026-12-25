import type { INestApplication } from '@nestjs/common'
import { jest } from '@jest/globals'
import { SITEVERIFY_URL } from '@/common/captcha'
import { postQuery } from './app.utils'
import { CAPTCHA_HEADERS } from './captcha.constants'

export function acceptCaptcha(): void {
  const realFetch = globalThis.fetch

  jest.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    if (input !== SITEVERIFY_URL) return realFetch(input, init)

    return Promise.resolve(Response.json({ success: true }))
  })
}

export async function sendWithCaptcha(
  app: INestApplication,
  query: string,
  variables?: object,
): Promise<unknown> {
  const response = await postQuery(app, query, variables, CAPTCHA_HEADERS)

  return response.json()
}
