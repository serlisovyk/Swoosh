import { CsvSeparator } from '@/shared/graphql/generated'
import { DECIMAL_SAMPLE } from '../../constants'

export function readCsvSeparator(): CsvSeparator {
  const written = new Intl.NumberFormat(navigator.language).format(
    DECIMAL_SAMPLE,
  )

  const hasDecimalComma = written.includes(',')

  if (hasDecimalComma) return CsvSeparator.SEMICOLON

  return CsvSeparator.COMMA
}
