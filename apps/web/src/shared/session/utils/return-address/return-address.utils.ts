import { ROUTES } from '@/shared/config'
import {
  RETURN_ADDRESS_PARAMETER,
  RETURN_ADDRESS_PATTERN,
} from '../../constants'

export function readReturnAddress(searchParams: URLSearchParams) {
  const address = searchParams.get(RETURN_ADDRESS_PARAMETER) ?? ''

  if (!RETURN_ADDRESS_PATTERN.test(address)) return ROUTES.ACCOUNT

  return address
}

export function getSignInAddress(returnAddress: string) {
  const query = new URLSearchParams({
    [RETURN_ADDRESS_PARAMETER]: returnAddress,
  })

  return `${ROUTES.SIGN_IN}?${query}`
}
