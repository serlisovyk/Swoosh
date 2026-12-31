import { CombinedGraphQLErrors } from '@apollo/client'
import { describe, expect, test } from '@jest/globals'
import { readDownloadFailure } from './download-failure.utils'

function refuse(extensions: Record<string, unknown>) {
  return new CombinedGraphQLErrors({
    errors: [{ message: 'Refused', extensions }],
  })
}

describe('readDownloadFailure', () => {
  test('asks to narrow a list that is too long', () => {
    const error = refuse({
      code: 'VALIDATION_FAILED',
      fields: { input: 'TOO_LONG' },
    })

    expect(readDownloadFailure(error)).toBe(
      'The list is too long for one file. Narrow it by the search or filters.',
    )
  })

  test('names the limit of requests', () => {
    const error = refuse({ code: 'TOO_MANY_REQUESTS', retryAfter: 40 })

    expect(readDownloadFailure(error)).toBe(
      'Too many requests. Try again a little later.',
    )
  })

  test('says that the shop cannot be reached', () => {
    expect(readDownloadFailure(new TypeError('Failed to fetch'))).toBe(
      'The shop cannot be reached. Check the connection and retry.',
    )
  })

  test('says nothing of an ended session, which the panel tells itself', () => {
    const error = refuse({ code: 'UNAUTHORIZED' })

    expect(readDownloadFailure(error)).toBeUndefined()
  })
})
