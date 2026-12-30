import { describe, expect, test } from '@jest/globals'
import { toSearchStatus } from './search-status.utils'

const FOUND = {
  viewer: 'ADMIN',
  text: 'anna',
  isTooShort: false,
  isSearching: false,
  hasFailed: false,
  foundCount: 1,
} as const

describe('toSearchStatus', () => {
  test.each([
    [1, '1 result'],
    [5, '5 results'],
  ])('counts %i results as "%s", unseen', (foundCount, message) => {
    const status = toSearchStatus({ ...FOUND, foundCount })

    expect(status).toEqual({ message, isShown: false })
  })

  test('says nothing of its own next to a failure', () => {
    const status = toSearchStatus({ ...FOUND, hasFailed: true, foundCount: 0 })

    expect(status).toEqual({ message: '', isShown: false })
  })
})
