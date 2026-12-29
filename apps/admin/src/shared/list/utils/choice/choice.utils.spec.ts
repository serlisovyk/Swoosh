import { describe, expect, test } from '@jest/globals'
import { findOption, readChoice } from './choice.utils'

const OPTIONS = [
  { value: '', label: 'All' },
  { value: 'paid', label: 'Paid' },
]

describe('findOption', () => {
  test('finds the option of a value', () => {
    expect(findOption(OPTIONS, 'paid')?.label).toBe('Paid')
    expect(findOption(OPTIONS, 'other')).toBeUndefined()
  })
})

describe('readChoice', () => {
  test.each([
    ['paid', 'paid'],
    ['other', ''],
    [null, ''],
  ])('reads %s as %j', (value, choice) => {
    expect(readChoice(OPTIONS, value)).toBe(choice)
  })
})
