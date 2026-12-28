import { toApiFailure } from '@/shared/apollo'
import { MISSING_ORDER_CODES } from '../../constants'

export function readOrderFailure(error: unknown) {
  if (!error) return { isNotFound: false, errorMessage: undefined }

  const { code, message } = toApiFailure(error)

  const isNotFound = MISSING_ORDER_CODES.includes(code)

  return { isNotFound, errorMessage: message }
}
