import { describe, expect, test } from '@jest/globals'
import { readSearch } from './read-search.utils'

describe('readSearch', () => {
  test.each([
    ['', ''],
    ['   ', ''],
    ['  Anna Smith ', 'Anna Smith'],
  ])('reads "%s" as "%s"', (text, search) => {
    expect(readSearch(text)).toBe(search)
  })

  test('cuts a text to what the API takes', () => {
    expect(readSearch('a'.repeat(300))).toHaveLength(254)
  })
})
