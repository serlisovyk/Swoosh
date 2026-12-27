import { CombinedGraphQLErrors } from '@apollo/client'
import { describe, expect, test } from '@jest/globals'
import { createRefusal } from '@/tests/utils'
import { toApiFailure } from './api-failure.utils'

describe('toApiFailure', () => {
  test('reads the code of an answer of the API', () => {
    const error = new CombinedGraphQLErrors(createRefusal('FORBIDDEN'))

    const failure = toApiFailure(error)

    expect(failure.code).toBe('FORBIDDEN')
  })

  test('takes anything else for an API that cannot be reached', () => {
    const failure = toApiFailure(new TypeError('Failed to fetch'))

    expect(failure.code).toBe('UNAVAILABLE')
  })
})
