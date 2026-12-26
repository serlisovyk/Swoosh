import { sessionStore } from '@/shared/utils'
import {
  ORDER_PAGE_ADDRESS_KEY,
  PAYMENT_RETURN_PARAMETER,
  PAYMENT_RETURN_VALUE,
} from '../../constants'

export function keepOrderAddress(
  pathname: string,
  searchParams: URLSearchParams,
) {
  const kept = new URLSearchParams(searchParams)
  kept.delete(PAYMENT_RETURN_PARAMETER)

  const search = kept.toString()
  const address = [pathname, search].filter(Boolean).join('?')

  sessionStore.write(ORDER_PAGE_ADDRESS_KEY, address)
}

export function readOrderAddress() {
  return sessionStore.read(ORDER_PAGE_ADDRESS_KEY)
}

export function toReturnAddress(address: string, isFromSuccess: boolean) {
  if (!isFromSuccess) return address

  const separator = address.includes('?') ? '&' : '?'

  return `${address}${separator}${PAYMENT_RETURN_PARAMETER}=${PAYMENT_RETURN_VALUE}`
}
