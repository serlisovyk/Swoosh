import { describe, expect, test } from '@jest/globals'
import { getIconNames } from './icon-names.utils'

describe('getIconNames', () => {
  test('gives every name that Icon takes', () => {
    const names = getIconNames()

    expect(names).toContain('search')
    expect(names).toContain('handbag-check')
    expect(new Set(names).size).toBe(names.length)
  })
})
