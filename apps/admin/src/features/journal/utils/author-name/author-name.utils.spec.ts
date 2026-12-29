import { describe, expect, test } from '@jest/globals'
import { toAuthorName } from './author-name.utils'

describe('toAuthorName', () => {
  test('signs an entry without a person as the shop', () => {
    expect(toAuthorName({ name: 'Jane Doe' })).toBe('Jane Doe')
    expect(toAuthorName(null)).toBe('Shop')
  })
})
