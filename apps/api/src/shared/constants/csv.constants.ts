export const CSV_BYTE_ORDER_MARK = '\uFEFF'

export const CSV_LINE_END = '\r\n'

export const CSV_TEXT_MARK = "'"

export const CSV_ROWS_MAX = 10_000

export const CSV_TIME_LENGTH = 'YYYY-MM-DD HH:mm'.length

export const CSV_FORMULA_PATTERN =
  /^(?=[=+\-@\t\r\n])|(?=[=+\-@])(?<=[,;\t\r\n]"*)/g

export const CSV_SEPARATOR = {
  COMMA: 'COMMA',
  SEMICOLON: 'SEMICOLON',
} as const

export const CSV_DIALECTS = {
  [CSV_SEPARATOR.COMMA]: { delimiter: ',', decimalMark: '.' },
  [CSV_SEPARATOR.SEMICOLON]: { delimiter: ';', decimalMark: ',' },
} as const
