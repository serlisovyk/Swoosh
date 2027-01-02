import { describe, expect, test } from '@jest/globals'
import { keepDigits } from '.'

describe('keepDigits', () => {
  test.each([
    ['', ''],
    ['12', '12'],
    ['$1,299', '1299'],
    ['-4.5 pairs', '45'],
  ])('leaves of %p only %p', (text, digits) => {
    expect(keepDigits(text)).toBe(digits)
  })
})
