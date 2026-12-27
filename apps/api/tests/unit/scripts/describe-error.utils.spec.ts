import { describe, expect, test } from '@jest/globals'
import { DrizzleQueryError } from 'drizzle-orm'
import { ValidationException } from '@/common/validation'
import { describeError } from '@/scripts/describe-error.utils'

describe('describeError', () => {
  test('names the fields of a refused input', () => {
    const error = new ValidationException({ email: 'INVALID' })

    expect(describeError(error)).toBe('{"email":"INVALID"}')
  })

  test('gives the cause of a failed query without its parameters', () => {
    const cause = new Error('connection refused')
    const error = new DrizzleQueryError('insert', ['SECRET'], cause)

    expect(describeError(error)).toBe('Error: connection refused')
  })

  test('gives any other error as it is', () => {
    expect(describeError(new Error('Refused'))).toBe('Error: Refused')
  })
})
