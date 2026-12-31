import { API_FAILURE_CODE, FIELD_ERROR_CODE } from '@swoosh/shared'
import { toApiFailure } from '@/shared/apollo'
import { TOO_LONG_CSV_MESSAGE } from '../../constants'

export function readDownloadFailure(error: unknown): string | undefined {
  const { code, fields, message } = toApiFailure(error)

  if (code === API_FAILURE_CODE.UNAUTHORIZED) return

  if (fields?.input === FIELD_ERROR_CODE.TOO_LONG) return TOO_LONG_CSV_MESSAGE

  return message
}
