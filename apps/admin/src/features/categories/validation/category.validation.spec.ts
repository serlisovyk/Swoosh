import { describe, expect, test } from '@jest/globals'
import { checkAddress, checkName } from './category.validation'

describe('checkName', () => {
  test.each(['a'.repeat(100), `  ${'a'.repeat(100)}  `])(
    'takes a name up to the limit, spaces around it not counted',
    (name) => {
      expect(checkName(name)).toBeUndefined()
    },
  )

  test('refuses a longer name', () => {
    expect(checkName('a'.repeat(101))).toBe('TOO_LONG')
  })
})

describe('checkAddress', () => {
  test.each(['', 'running', 'high-tops-2', 'a'.repeat(100)])(
    'takes %j',
    (address) => {
      expect(checkAddress(address)).toBeUndefined()
    },
  )

  test.each(['Trail', 'trail paths', '-trail', 'trail--paths', ' trail '])(
    'refuses %j',
    (address) => {
      expect(checkAddress(address)).toBe('INVALID')
    },
  )

  test('refuses a long address', () => {
    expect(checkAddress('a'.repeat(101))).toBe('TOO_LONG')
  })
})
