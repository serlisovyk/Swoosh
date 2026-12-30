import { describe, expect, test } from '@jest/globals'
import {
  findStockedSizes,
  formatSizeList,
  formatSizes,
  parseSizes,
} from './sizes.utils'

describe('parseSizes', () => {
  test.each([
    ['40, 41, 42.5', [40, 41, 42.5]],
    ['40 41\t42', [40, 41, 42]],
    [' 40,41 , 42, ', [40, 41, 42]],
    ['43, 15, 60', [43, 15, 60]],
  ])('reads %j', (text, sizes) => {
    expect(parseSizes(text)).toEqual({ sizes })
  })

  test.each([
    ['nothing but commas', ',,', 'REQUIRED'],
    ['a word', '40, big', 'INVALID'],
    ['too small', '14.5', 'INVALID'],
    ['too large', '61', 'INVALID'],
    ['two decimal places', '42.25', 'INVALID'],
    ['an exponent', '4e1', 'INVALID'],
    ['a sign', '+40', 'INVALID'],
    ['a repeated size', '40, 40.0', 'TAKEN'],
    [
      'more than thirty',
      Array.from({ length: 31 }, (_, index) => 20 + index).join(' '),
      'TOO_LONG',
    ],
  ])('refuses %s', (_name, text, code) => {
    expect(parseSizes(text)).toEqual({ code })
  })
})

describe('formatSizes', () => {
  test('lists the sizes with commas', () => {
    expect(formatSizes([40, 41, 42.5])).toBe('40, 41, 42.5')
  })
})

describe('findStockedSizes', () => {
  test('gives the sizes that have pairs', () => {
    const sizes = [
      { size: 40, stock: 0 },
      { size: 41, stock: 2 },
      { size: 42, stock: 1 },
    ]

    expect(findStockedSizes(sizes)).toEqual([41, 42])
  })
})

describe('formatSizeList', () => {
  test.each([
    [[41], '41'],
    [[41, 42], '41 and 42'],
    [[41, 42, 43], '41, 42 and 43'],
  ])('reads %j aloud', (sizes, text) => {
    expect(formatSizeList(sizes)).toBe(text)
  })
})
