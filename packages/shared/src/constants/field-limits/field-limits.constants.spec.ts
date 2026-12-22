import { describe, expect, test } from '@jest/globals'
import { PHONE_PATTERN } from './field-limits.constants.js'

describe('PHONE_PATTERN', () => {
  test.each([
    ['10 digits', '9161234567'],
    ['10 digits after a plus', '+9161234567'],
    ['15 digits', '123456789012345'],
    ['15 digits after a plus', '+123456789012345'],
  ])('accepts %s', (_, phone) => {
    expect(PHONE_PATTERN.test(phone)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['9 digits', '916123456'],
    ['16 digits', '1234567890123456'],
    ['a plus without digits', '+'],
    ['a plus in the middle', '7916+1234567'],
    ['spaces', '+7 916 123 45 67'],
    ['dashes and brackets', '+7(916)123-45-67'],
    ['letters', '+7916123456a'],
    ['a line break at the end', '+79161234567\n'],
    ['digits of another script', '٩١٦١٢٣٤٥٦٧'],
  ])('rejects %s', (_, phone) => {
    expect(PHONE_PATTERN.test(phone)).toBe(false)
  })
})
