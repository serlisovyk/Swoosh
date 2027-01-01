import { describe, expect, test } from '@jest/globals'
import {
  HEX_COLOR_PATTERN,
  PHONE_PATTERN,
  SHOP_PHONE_PATTERN,
  SLUG_PATTERN,
  UNQUOTED_ASCII_PATTERN,
} from './field-limits.constants'

describe('UNQUOTED_ASCII_PATTERN', () => {
  test.each([
    ['an address', 'jane@example.com'],
    ['signs before the at', "o'brien+shop@example.com"],
    ['an international domain as xn--', 'jane@xn--bcher-kva.example'],
  ])('accepts %s', (_, value) => {
    expect(UNQUOTED_ASCII_PATTERN.test(value)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['a quote', '"jane"@example.com'],
    ['a space', 'ja ne@example.com'],
    ['a line break at the end', 'jane@example.com\n'],
    ['a line separator', 'a\u2028b@example.com'],
    ['a direction override', 'a\u202Eb@example.com'],
    ['a full-width comma', 'a\uFF0Cb@example.com'],
    ['a Cyrillic letter', 'j\u0430ne@example.com'],
  ])('rejects %s', (_, value) => {
    expect(UNQUOTED_ASCII_PATTERN.test(value)).toBe(false)
  })
})

describe('PHONE_PATTERN', () => {
  test.each([
    ['a short number', '112'],
    ['a number with the code of a country', '12025550123'],
    ['20 digits', '12345678901234567890'],
  ])('accepts %s', (_, phone) => {
    expect(PHONE_PATTERN.test(phone)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['21 digits', '123456789012345678901'],
    ['a plus', '+12025550123'],
    ['spaces', '1 202 555 01 23'],
    ['dashes and brackets', '1(202)555-01-23'],
    ['letters', '1202555012a'],
    ['a line break at the end', '12025550123\n'],
    ['digits of another script', '٢٠٢٥٥٥٠١٢٣'],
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
    ['a letter with an accent', 'café'],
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

describe('SHOP_PHONE_PATTERN', () => {
  test.each([
    ['digits with a hyphen', '555-0147'],
    ['a plus, spaces and brackets', '+1 (202) 555-01-23'],
  ])('accepts %s', (_, phone) => {
    expect(SHOP_PHONE_PATTERN.test(phone)).toBe(true)
  })

  test.each([
    ['an empty string', ''],
    ['letters', '555-CALL'],
    ['a dot', '555.0147'],
    ['a line break at the end', '555-0147\n'],
  ])('rejects %s', (_, phone) => {
    expect(SHOP_PHONE_PATTERN.test(phone)).toBe(false)
  })
})
