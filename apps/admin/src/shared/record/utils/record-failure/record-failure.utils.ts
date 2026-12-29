import { toApiFailure } from '@/shared/apollo'
import { MISSING_RECORD_CODES } from '../../constants'

export function readRecordFailure(error: unknown) {
  if (!error) return { isNotFound: false, errorMessage: undefined }

  const { code, message } = toApiFailure(error)

  const isNotFound = MISSING_RECORD_CODES.includes(code)

  return { isNotFound, errorMessage: message }
}
