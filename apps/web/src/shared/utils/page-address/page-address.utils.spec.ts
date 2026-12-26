import { describe, expect, test } from '@jest/globals'
import { readPageNumber } from './page-address.utils'

describe('readPageNumber', () => {
  test.each([
    ['2', 2],
    [null, 1],
    ['0', 1],
    ['-1', 1],
    ['1.5', 1],
    ['two', 1],
    ['99', 50],
  ])('reads %j as the page %i', (value, expected) => {
    const page = readPageNumber(value, 50)

    expect(page).toBe(expected)
  })
})
