import { CombinedGraphQLErrors } from '@apollo/client'
import { describe, expect, test } from '@jest/globals'
import { toApiFailure } from './api-failure.utils'

describe('toApiFailure', () => {
  test('reads the answer of the API', () => {
    const error = new CombinedGraphQLErrors({
      errors: [{ message: 'Refused', extensions: { code: 'NOT_FOUND' } }],
    })

    const failure = toApiFailure(error)

    expect(failure).toEqual({
      code: 'NOT_FOUND',
      message: 'We could not find this.',
    })
  })

  test('says that the API cannot be reached without its answer', () => {
    const failure = toApiFailure(new TypeError('Failed to fetch'))

    expect(failure).toEqual({
      code: 'UNAVAILABLE',
      message: 'The shop cannot be reached. Check the connection and retry.',
    })
  })
})
