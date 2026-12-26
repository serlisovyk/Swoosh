import { sessionStore } from '@/shared/utils'
import {
  ORDER_PAGE_ADDRESS_KEY,
  PAYMENT_RETURN_PARAMETER,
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
