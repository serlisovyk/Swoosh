import { toApiFailure } from '@/shared/apollo'
import { MISSING_ORDER_CODES } from '../../constants'

export function readOrderFailure(error: unknown) {
  if (!error) return { isMissing: false, errorMessage: undefined }

  const { code, message } = toApiFailure(error)

  const isMissing = MISSING_ORDER_CODES.includes(code)

  return { isMissing, errorMessage: message }
}
