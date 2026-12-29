import { toApiFailure } from '@/shared/apollo'
import { MISSING_ORDER_CODES, STALE_ORDER_CODES } from '../../constants'

export function readOrderFailure(error: unknown) {
  if (!error) return { isNotFound: false, errorMessage: undefined }

  const { code, message } = toApiFailure(error)

  const isNotFound = MISSING_ORDER_CODES.includes(code)

  return { isNotFound, errorMessage: message }
}

export function readActionFailure(error: unknown): string {
  const { code, message } = toApiFailure(error)

  if (STALE_ORDER_CODES.includes(code)) {
    return 'The order has changed meanwhile, so nothing was done. Check it and try again.'
  }

  return message
}
