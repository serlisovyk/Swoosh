import { describe, expect, test } from '@jest/globals'
import { readApiFailure } from './api-failure.utils'

describe('readApiFailure', () => {
  test.each([
    ['FORBIDDEN', 'You do not have access to this.'],
    ['UNAUTHORIZED', 'Sign in to continue.'],
    ['NOT_FOUND', 'We could not find this.'],
    ['CAPTCHA_FAILED', 'The check that you are not a robot failed. Try again.'],
    ['INTERNAL', 'Something went wrong. Try again.'],
    ['CONFLICT', 'Something went wrong. Try again.'],
  ])('gives the code %s its message', (code, message) => {
    const failure = readApiFailure({ code })

    expect(failure).toEqual({ code, message })
  })

  test('keeps the errors of fields', () => {
    const extensions = {
      code: 'VALIDATION_FAILED',
      fields: { email: 'TAKEN' },
    }

    const failure = readApiFailure(extensions)

    expect(failure.fields).toEqual({ email: 'TAKEN' })
  })

  test('knows that an email is invited already', () => {
    const extensions = {
      code: 'VALIDATION_FAILED',
      fields: { email: 'INVITED' },
    }

    const failure = readApiFailure(extensions)

    expect(failure.fields).toEqual({ email: 'INVITED' })
  })

  test('drops errors of fields with an unknown code', () => {
    const extensions = {
      code: 'VALIDATION_FAILED',
      fields: { email: 'SOMETHING_NEW' },
    }

    const failure = readApiFailure(extensions)

    expect(failure.fields).toBeUndefined()
  })

  test('keeps the seconds to wait', () => {
    const extensions = { code: 'TOO_MANY_REQUESTS', retryAfter: 30 }

    const failure = readApiFailure(extensions)

    expect(failure).toEqual({
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many requests. Try again a little later.',
      retryAfter: 30,
    })
  })

  test.each([undefined, {}, { code: 'SOMETHING_NEW' }])(
    'takes %j for an internal error',
    (extensions) => {
      const failure = readApiFailure(extensions)

      expect(failure.code).toBe('INTERNAL')
    },
  )
})
