import { describe, expect, test } from '@jest/globals'
import { toDateTimeInput, toExpiresAt } from './date-time-input.utils'

const SAVED = new Date(2027, 0, 5, 8, 7, 15).toISOString()

describe('toDateTimeInput', () => {
  test('writes a moment by the clock of the person, without seconds', () => {
    expect(toDateTimeInput(SAVED)).toBe('2027-01-05T08:07')
  })
})

describe('toExpiresAt', () => {
  test('keeps the seconds of an end that nobody touched', () => {
    expect(toExpiresAt('2027-01-05T08:07', SAVED)).toBe(SAVED)
  })

  test('reads a changed text by the clock of the person', () => {
    const changed = new Date(2027, 0, 5, 9, 0).toISOString()

    expect(toExpiresAt('2027-01-05T09:00', SAVED)).toBe(changed)
    expect(toExpiresAt('2027-01-05T09:00', null)).toBe(changed)
  })

  test('has no end for an empty text', () => {
    expect(toExpiresAt('', SAVED)).toBeNull()
  })
})
