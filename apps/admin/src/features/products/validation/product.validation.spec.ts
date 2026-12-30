import { describe, expect, test } from '@jest/globals'
import {
  checkColorName,
  checkDescription,
  checkOldPrice,
  checkPrice,
  checkReleaseYear,
  checkSizes,
  findLeftOutSizes,
} from './product.validation'

describe('checkDescription', () => {
  test('takes a text up to the limit and refuses a longer one', () => {
    expect(checkDescription('a'.repeat(2000))).toBeUndefined()
    expect(checkDescription('a'.repeat(2001))).toBe('TOO_LONG')
  })
})

describe('checkPrice', () => {
  test.each(['1', '129.90', '1000000'])('takes %j', (price) => {
    expect(checkPrice(price)).toBeUndefined()
  })

  test.each(['0', '0.00', '1,5', '12.345', '-5', '1e3', '1000000.01'])(
    'refuses %j',
    (price) => {
      expect(checkPrice(price)).toBe('INVALID')
    },
  )
})

describe('checkOldPrice', () => {
  test.each([
    ['', '10', undefined],
    ['12', '10', undefined],
    ['10', '10', 'BELOW_MINIMUM'],
    ['9.99', '10', 'BELOW_MINIMUM'],
    ['1,5', '10', 'INVALID'],
    ['12', 'wrong', undefined],
  ])('reads %j over the price %j as %s', (oldPrice, price, code) => {
    expect(checkOldPrice(oldPrice, { price })).toBe(code)
  })
})

describe('checkReleaseYear', () => {
  test.each(['', '1900', '2100', ' 2025 '])('takes %j', (year) => {
    expect(checkReleaseYear(year)).toBeUndefined()
  })

  test.each(['1899', '2101', '25', '2025.5', 'now'])('refuses %j', (year) => {
    expect(checkReleaseYear(year)).toBe('INVALID')
  })
})

describe('the sizes of a color with pairs', () => {
  test('names the sizes with pairs that the text leaves out', () => {
    expect(findLeftOutSizes('40, 43', [40, 41, 42])).toEqual([41, 42])
  })

  test('are refused when one with pairs is left out', () => {
    expect(checkSizes('40', [40, 41])).toBe('UNAVAILABLE')
    expect(checkSizes('41, 40', [40, 41])).toBeUndefined()
    expect(checkSizes('big', [40])).toBe('INVALID')
  })
})

describe('checkColorName', () => {
  const colors = [{ name: 'Black' }, { name: ' black ' }, { name: 'Sand' }]

  test('refuses a name an earlier color has', () => {
    expect(checkColorName(' black ', colors, 1)).toBe('TAKEN')
  })

  test('takes the first of two equal names', () => {
    expect(checkColorName('Black', colors, 0)).toBeUndefined()
  })
})
