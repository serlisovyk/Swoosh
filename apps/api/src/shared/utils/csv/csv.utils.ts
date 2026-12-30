import { CENTS_IN_DOLLAR } from '@swoosh/shared'
import {
  CSV_BYTE_ORDER_MARK,
  CSV_DIALECTS,
  CSV_FORMULA_PATTERN,
  CSV_LINE_END,
  CSV_TEXT_MARK,
  CSV_TIME_LENGTH,
} from '../../constants'
import type { CsvAmount, CsvDialect, CsvSeparator, CsvValue } from '../../types'

export function toCsv(
  headings: string[],
  rows: CsvValue[][],
  separator: CsvSeparator,
): string {
  const dialect = CSV_DIALECTS[separator]

  const lines = [headings, ...rows].map((row) => toCsvLine(row, dialect))

  return `${CSV_BYTE_ORDER_MARK}${lines.join('')}`
}

export function markAsText(value: string): string {
  return `${CSV_TEXT_MARK}${value}`
}

export function toCsvTime(moment: Date): string {
  return moment.toISOString().slice(0, CSV_TIME_LENGTH).replace('T', ' ')
}

function toCsvLine(row: CsvValue[], dialect: CsvDialect): string {
  const cells = row.map((value) => toCsvCell(value, dialect))

  return `${cells.join(dialect.delimiter)}${CSV_LINE_END}`
}

function toCsvCell(value: CsvValue, dialect: CsvDialect): string {
  if (value === null) return ''

  if (typeof value === 'string') return toTextCell(value, dialect)

  if (typeof value === 'number') {
    return String(value).replace('.', dialect.decimalMark)
  }

  return toAmountCell(value, dialect)
}

function toTextCell(value: string, { delimiter }: CsvDialect): string {
  const text = value.replace(CSV_FORMULA_PATTERN, CSV_TEXT_MARK)

  const isQuoted = [delimiter, '"', '\r', '\n'].some((sign) =>
    text.includes(sign),
  )

  if (!isQuoted) return text

  return `"${text.replaceAll('"', '""')}"`
}

function toAmountCell(
  { cents }: CsvAmount,
  { decimalMark }: CsvDialect,
): string {
  const sign = cents < 0 ? '-' : ''
  const absolute = Math.abs(cents)

  const dollars = Math.trunc(absolute / CENTS_IN_DOLLAR)
  const rest = String(absolute % CENTS_IN_DOLLAR).padStart(2, '0')

  return `${sign}${dollars}${decimalMark}${rest}`
}
