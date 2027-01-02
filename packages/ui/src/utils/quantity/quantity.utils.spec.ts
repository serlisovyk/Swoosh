import { describe, expect, test } from '@jest/globals'
import { resolveQuantity } from './quantity.utils'

describe('resolveQuantity', () => {
  test.each([
    ['', 2],
    ['0', 1],
    ['04', 4],
    ['99', 5],
  ])('turns the typed %p into %p', (draft, expected) => {
    expect(resolveQuantity(draft, 2, 1, 5)).toBe(expected)
  })
})
