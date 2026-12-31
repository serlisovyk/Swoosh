import { describe, expect, test } from '@jest/globals'
import { checkSummary, checkText, checkTitle } from './article.validation'

const FILES = { knownFileIds: ['a', 'b'], coverFileId: 'cover' }

function photos(count: number) {
  return Array.from({ length: count }, (_, index) => `![A](p${index})`).join(
    ' ',
  )
}

describe('checkText', () => {
  test.each([
    ['no photo', 'Text'],
    ['a saved or added photo', '![A shoe](a)'],
    ['one photo named twice', '![A shoe](a) ![A shoe](a)'],
  ])('takes a text with %s', (_, text) => {
    expect(checkText(text, FILES)).toBeUndefined()
  })

  test.each([
    ['TOO_LONG', 'a'.repeat(30_001)],
    ['TOO_SHORT', '![](a)'],
    ['TOO_SHORT', '![A shoe](a) ![ ](a)'],
    ['INVALID', `![${'a'.repeat(201)}](a)`],
    ['UNAVAILABLE', '![A shoe](c)'],
    ['TAKEN', '![A shoe](cover)'],
  ])('refuses with %s the text %j', (code, text) => {
    expect(checkText(text, FILES)).toBe(code)
  })

  test('refuses more than 20 photos', () => {
    const knownFileIds = Array.from({ length: 21 }, (_, index) => `p${index}`)
    const files = { knownFileIds, coverFileId: undefined }

    expect(checkText(photos(20), files)).toBeUndefined()
    expect(checkText(photos(21), files)).toBe('USED_UP')
  })
})

describe('the other fields', () => {
  test('refuse a long title and summary, spaces around not counted', () => {
    expect(checkTitle(` ${'a'.repeat(150)} `)).toBeUndefined()
    expect(checkTitle('a'.repeat(151))).toBe('TOO_LONG')
    expect(checkSummary(` ${'a'.repeat(300)} `)).toBeUndefined()
    expect(checkSummary('a'.repeat(301))).toBe('TOO_LONG')
  })
})
