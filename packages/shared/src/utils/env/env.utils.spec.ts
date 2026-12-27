import { describe, expect, test } from '@jest/globals'
import { readOrigin, readVariable } from './env.utils'

describe('readVariable', () => {
  test('gives the value', () => {
    const value = readVariable('API_KEY', 'test-key')

    expect(value).toBe('test-key')
  })

  test.each([undefined, ''])('names the variable for %j', (value) => {
    expect(() => readVariable('API_KEY', value)).toThrow(
      'Environment variable API_KEY is not set',
    )
  })
})

describe('readOrigin', () => {
  test.each([
    ['http://localhost:4100', 'http://localhost:4100'],
    ['https://api.example.com/graphql/', 'https://api.example.com'],
  ])('reads %s as the origin %s', (value, expected) => {
    const origin = readOrigin('API_URL', value)

    expect(origin).toBe(expected)
  })

  test('names the variable that is missing', () => {
    expect(() => readOrigin('API_URL', undefined)).toThrow(
      'Environment variable API_URL is not set',
    )
  })

  test.each(['localhost:4100', 'ftp://example.com', 'not an address'])(
    'refuses %s without printing it',
    (value) => {
      expect(() => readOrigin('API_URL', value)).toThrow(
        /^Environment variable API_URL is not an http or https address$/,
      )
    },
  )
})
