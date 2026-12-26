import { CombinedGraphQLErrors } from '@apollo/client'
import { describe, expect, test } from '@jest/globals'
import { toApiFailure } from './api-failure.utils'

function apiError(extensions: Record<string, unknown>) {
  return new CombinedGraphQLErrors({
    errors: [{ message: 'Refused', extensions }],
  })
}

describe('toApiFailure', () => {
  test.each([
    ['FORBIDDEN', 'You do not have access to this.'],
    ['UNAUTHORIZED', 'Sign in to continue.'],
    ['NOT_FOUND', 'We could not find this.'],
    ['CAPTCHA_FAILED', 'The check that you are not a robot failed. Try again.'],
    ['INTERNAL', 'Something went wrong. Try again.'],
    ['CONFLICT', 'Something went wrong. Try again.'],
  ])('gives the code %s its message', (code, message) => {
    const failure = toApiFailure(apiError({ code }))

    expect(failure).toEqual({ code, message })
  })

  test('keeps the errors of fields', () => {
    const error = apiError({
      code: 'VALIDATION_FAILED',
      fields: { email: 'TAKEN' },
    })

    const failure = toApiFailure(error)

    expect(failure.fields).toEqual({ email: 'TAKEN' })
  })

  test('keeps the seconds to wait', () => {
    const error = apiError({ code: 'TOO_MANY_REQUESTS', retryAfter: 30 })

    const failure = toApiFailure(error)

    expect(failure).toEqual({
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many requests. Try again a little later.',
      retryAfter: 30,
    })
  })

  test.each([{}, { code: 'SOMETHING_NEW' }])(
    'takes an unknown code for an internal error',
    (extensions) => {
      const failure = toApiFailure(apiError(extensions))

      expect(failure.code).toBe('INTERNAL')
    },
  )

  test('says that the API cannot be reached without its answer', () => {
    const failure = toApiFailure(new TypeError('Failed to fetch'))

    expect(failure).toEqual({
      code: 'UNAVAILABLE',
      message: 'The shop cannot be reached. Check the connection and retry.',
    })
  })
})
