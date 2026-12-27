import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { readPublicEnv, readServerEnv, readSiteEnv } from './env.config'

function setEnv(values: Record<string, string>) {
  jest.replaceProperty(process, 'env', {
    ...process.env,
    NEXT_PUBLIC_API_URL: 'http://localhost:4100',
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'test-site-key',
    API_URL: 'http://api:4100',
    WEB_SERVER_SECRET: 'test-secret',
    ...values,
  })
}

afterEach(() => void jest.restoreAllMocks())

describe('readPublicEnv', () => {
  test('gives the origin of the address for the browser', () => {
    setEnv({ NEXT_PUBLIC_API_URL: 'https://api.example.com/graphql/' })

    const env = readPublicEnv()

    expect(env).toEqual({
      apiUrl: 'https://api.example.com',
      turnstileSiteKey: 'test-site-key',
    })
  })

  test('works in a browser without URL.parse', () => {
    jest.spyOn(URL, 'parse').mockImplementation(() => {
      throw new TypeError('URL.parse is not a function')
    })

    setEnv({})

    const env = readPublicEnv()

    expect(env.apiUrl).toBe('http://localhost:4100')
  })

  test.each(['NEXT_PUBLIC_API_URL', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY'])(
    'names %s when it is missing',
    (name) => {
      setEnv({ [name]: '' })

      expect(() => readPublicEnv()).toThrow(
        `Environment variable ${name} is not set`,
      )
    },
  )

  test.each(['localhost:4100', 'ftp://example.com', 'not an address'])(
    'refuses %s without printing it',
    (value) => {
      setEnv({ NEXT_PUBLIC_API_URL: value })

      expect(() => readPublicEnv()).toThrow(
        /^Environment variable NEXT_PUBLIC_API_URL is not an http or https address$/,
      )
    },
  )
})

describe('readServerEnv', () => {
  test('gives the address for the server and the secret', () => {
    setEnv({})

    const env = readServerEnv()

    expect(env).toEqual({
      apiUrl: 'http://api:4100',
      webServerSecret: 'test-secret',
    })
  })

  test.each(['API_URL', 'WEB_SERVER_SECRET'])(
    'names %s when it is missing',
    (name) => {
      setEnv({ [name]: '' })

      expect(() => readServerEnv()).toThrow(
        `Environment variable ${name} is not set`,
      )
    },
  )

  test('refuses a secret that no header can carry, without printing it', () => {
    setEnv({ WEB_SERVER_SECRET: 'first\nsecond' })

    expect(() => readServerEnv()).toThrow(
      /^Environment variable WEB_SERVER_SECRET has a character that a header cannot carry$/,
    )
  })
})

describe('readSiteEnv', () => {
  test('gives the origin of the site', () => {
    setEnv({ WEB_URL: 'https://example.com/shop/' })

    const env = readSiteEnv()

    expect(env).toEqual({ webUrl: 'https://example.com' })
  })

  test('names WEB_URL when it is missing', () => {
    setEnv({ WEB_URL: '' })

    expect(() => readSiteEnv()).toThrow(
      'Environment variable WEB_URL is not set',
    )
  })

  test('refuses an address that is not of the web, without printing it', () => {
    setEnv({ WEB_URL: 'example.com' })

    expect(() => readSiteEnv()).toThrow(
      /^Environment variable WEB_URL is not an http or https address$/,
    )
  })
})
