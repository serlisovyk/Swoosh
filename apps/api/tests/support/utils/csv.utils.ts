import { CSV_BYTE_ORDER_MARK, CSV_LINE_END } from '@/shared/constants'
import type { CsvReply } from './csv.types'

export function readCsvLines(reply: unknown): string[] {
  const [text] = isCsvReply(reply) ? Object.values(reply.data) : []

  if (!text?.startsWith(CSV_BYTE_ORDER_MARK)) {
    throw new Error(JSON.stringify(reply))
  }

  return text.slice(CSV_BYTE_ORDER_MARK.length).split(CSV_LINE_END).slice(0, -1)
}

function isCsvReply(reply: unknown): reply is CsvReply {
  if (typeof reply !== 'object' || reply === null || !('data' in reply)) {
    return false
  }

  return typeof reply.data === 'object' && reply.data !== null
}
