import { describe, expect, test } from '@jest/globals'
import { formatCents, toCents, toSumInCents } from './price.utils'

describe('toCents', () => {
  test.each([
    ['129', 12_900],
    ['129.9', 12_990],
    ['129.90', 12_990],
    ['19.99', 1999],
    ['0.07', 7],
    ['0.29', 29],
    [' 5 ', 500],
  ])('turns %j into %d cents', (text, cents) => {
    expect(toCents(text)).toBe(cents)
  })

  test.each([
    '',
    '1,5',
    '12.345',
    '-5',
    '1e3',
    '1 000',
    '12.',
    '.5',
    '$12',
    'abc',
  ])('refuses %j', (text) => {
    expect(toCents(text)).toBeUndefined()
  })
})

describe('formatCents', () => {
  test.each([
    [12_900, '129'],
    [12_990, '129.90'],
    [1999, '19.99'],
    [7, '0.07'],
  ])('writes %d as %j', (cents, text) => {
    expect(formatCents(cents)).toBe(text)
  })
})

describe('toSumInCents', () => {
  test.each([
    ['0', 0],
    ['150', 15_000],
    ['1000000', 100_000_000],
  ])('takes %j as %d cents', (text, cents) => {
    expect(toSumInCents(text)).toBe(cents)
  })

  test.each(['', '-1', '1,5', '1000000.01'])('refuses %j', (text) => {
    expect(toSumInCents(text)).toBeUndefined()
  })
})
