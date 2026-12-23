import { describe, expect, test } from '@jest/globals'
import {
  HEX_COLOR_PATTERN,
  PHONE_PATTERN,
  SLUG_PATTERN,
  UNQUOTED_ASCII_PATTERN,
} from './field-limits.constants'

describe('UNQUOTED_ASCII_PATTERN', () => {
  test.each([
    ['an address', 'ivan@example.com'],
    ['signs before the at', "o'brien+shop@example.com"],
    ['an international domain as xn--', 'ivan@xn--80a1acny.xn--p1ai'],
  ])('accepts %s', (_, value) => {
    expect(UNQUOTED_ASCII_PATTERN.test(value)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['a quote', '"ivan"@example.com'],
    ['a space', 'iv an@example.com'],
    ['a line break at the end', 'ivan@example.com\n'],
    ['a line separator', 'a\u2028b@example.com'],
    ['a direction override', 'a\u202Eb@example.com'],
    ['a full-width comma', 'a\uFF0Cb@example.com'],
    ['a Cyrillic letter', 'iv\u0430n@example.com'],
  ])('rejects %s', (_, value) => {
    expect(UNQUOTED_ASCII_PATTERN.test(value)).toBe(false)
  })
})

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

describe('SLUG_PATTERN', () => {
  test.each([
    ['one letter', 'a'],
    ['one word', 'sneakers'],
    ['digits', '2026'],
    ['words with single hyphens', 'air-max-90'],
  ])('accepts %s', (_, slug) => {
    expect(SLUG_PATTERN.test(slug)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['a capital letter', 'Sneakers'],
    ['a hyphen at the start', '-sneakers'],
    ['a hyphen at the end', 'sneakers-'],
    ['two hyphens in a row', 'air--max'],
    ['a space', 'air max'],
    ['an underscore', 'air_max'],
    ['a slash', 'air/max'],
    ['letters of another alphabet', 'кеды'],
    ['a line break at the end', 'sneakers\n'],
  ])('rejects %s', (_, slug) => {
    expect(SLUG_PATTERN.test(slug)).toBe(false)
  })
})

describe('HEX_COLOR_PATTERN', () => {
  test.each([
    ['six digits after a hash', '#1a2b3c'],
    ['capital letters', '#FFFFFF'],
  ])('accepts %s', (_, color) => {
    expect(HEX_COLOR_PATTERN.test(color)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['a color without a hash', '1a2b3c'],
    ['three digits', '#fff'],
    ['eight digits', '#1a2b3cff'],
    ['a letter after f', '#1a2b3g'],
    ['a name', 'black'],
    ['a line break at the end', '#1a2b3c\n'],
  ])('rejects %s', (_, color) => {
    expect(HEX_COLOR_PATTERN.test(color)).toBe(false)
  })
})
