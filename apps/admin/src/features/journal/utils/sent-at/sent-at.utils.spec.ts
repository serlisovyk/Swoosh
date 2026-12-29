import { describe, expect, test } from '@jest/globals'
import { toSentAt } from './sent-at.utils'

describe('toSentAt', () => {
  test('reads the time of the journal as one in UTC', () => {
    expect(toSentAt('2026-12-27 14:05 UTC')).toBe('2026-12-27T14:05Z')
  })
})
