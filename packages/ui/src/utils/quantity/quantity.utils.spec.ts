import { describe, expect, test } from '@jest/globals'
import { clampQuantity, resolveQuantity } from './quantity.utils'

describe('clampQuantity', () => {
  test.each([
    [0, 1, 5, 1],
    [3, 1, 5, 3],
    [9, 1, 5, 5],
    [9, 1, undefined, 9],
  ])('keeps %p between %p and %p', (quantity, min, max, expected) => {
    expect(clampQuantity(quantity, min, max)).toBe(expected)
  })
})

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
