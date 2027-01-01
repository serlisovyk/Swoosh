import { describe, expect, test } from '@jest/globals'
import { readPeriod } from './period.utils'

describe('readPeriod', () => {
  test.each([
    ['', 30],
    ['days=7', 7],
    ['days=90', 90],
    ['days=30', 30],
    ['days=12', 30],
    ['days=week', 30],
  ])('reads "%s" as %i days', (query, days) => {
    expect(readPeriod(new URLSearchParams(query)).days).toBe(days)
  })
})
