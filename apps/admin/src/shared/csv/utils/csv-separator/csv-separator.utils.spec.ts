import { afterEach, describe, expect, jest, test } from '@jest/globals'
import { CsvSeparator } from '@/shared/graphql/generated'
import { readCsvSeparator } from './csv-separator.utils'

describe('readCsvSeparator', () => {
  afterEach(() => void jest.restoreAllMocks())

  test.each([
    ['en-US', CsvSeparator.COMMA],
    ['en-GB', CsvSeparator.COMMA],
    ['de-DE', CsvSeparator.SEMICOLON],
    ['uk-UA', CsvSeparator.SEMICOLON],
  ])('for the language %s gives %s', (language, separator) => {
    jest.spyOn(navigator, 'language', 'get').mockReturnValue(language)

    expect(readCsvSeparator()).toBe(separator)
  })
})
