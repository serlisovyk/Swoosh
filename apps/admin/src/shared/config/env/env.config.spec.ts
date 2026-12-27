import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { readEnv } from './env.config'

function setEnv(values: Record<string, string>) {
  jest.replaceProperty(process, 'env', {
    ...process.env,
    VITE_API_URL: 'http://localhost:4100',
    VITE_WEB_URL: 'http://localhost:3100',
    VITE_TURNSTILE_SITE_KEY: 'test-site-key',
    ...values,
  })
}

describe('readEnv', () => {
  afterEach(() => void jest.restoreAllMocks())

  test('gives the origins of the addresses and the key of the captcha', () => {
    setEnv({
      VITE_API_URL: 'https://api.example.com/graphql/',
      VITE_WEB_URL: 'https://shop.example.com/',
    })

    const env = readEnv()

    expect(env).toEqual({
      apiUrl: 'https://api.example.com',
      webUrl: 'https://shop.example.com',
      turnstileSiteKey: 'test-site-key',
    })
  })

  test.each(['VITE_API_URL', 'VITE_WEB_URL', 'VITE_TURNSTILE_SITE_KEY'])(
    'names %s when it is missing',
    (name) => {
      setEnv({ [name]: '' })

      expect(() => readEnv()).toThrow(`Environment variable ${name} is not set`)
    },
  )

  test.each(['VITE_API_URL', 'VITE_WEB_URL'])(
    'refuses %s without a protocol of the web',
    (name) => {
      setEnv({ [name]: 'localhost:4100' })

      expect(() => readEnv()).toThrow(
        `Environment variable ${name} is not an http or https address`,
      )
    },
  )
})
