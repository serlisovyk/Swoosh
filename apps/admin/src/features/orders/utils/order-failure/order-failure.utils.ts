import { toApiFailure } from '@/shared/apollo'
import { STALE_ORDER_CODES } from '../../constants'

export function readActionFailure(error: unknown): string {
  const { code, message } = toApiFailure(error)

  if (STALE_ORDER_CODES.includes(code)) {
    return 'The order has changed meanwhile, so nothing was done. Check it and try again.'
  }

  return message
}
