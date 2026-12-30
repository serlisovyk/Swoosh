import { describe, expect, test } from '@jest/globals'
import { formatCents, toCents } from './price.utils'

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
