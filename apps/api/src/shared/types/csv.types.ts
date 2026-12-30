import type { CSV_DIALECTS, CSV_SEPARATOR } from '../constants'

export type CsvSeparator = (typeof CSV_SEPARATOR)[keyof typeof CSV_SEPARATOR]

export type CsvDialect = (typeof CSV_DIALECTS)[CsvSeparator]

export type CsvValue = string | number | CsvAmount | null

export interface CsvAmount {
  cents: number
}
