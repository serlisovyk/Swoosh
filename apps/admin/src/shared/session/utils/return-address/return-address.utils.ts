import { isInnerAddress } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { RETURN_ADDRESS_PARAMETER } from '../../constants'

export function readReturnAddress(searchParams: URLSearchParams) {
  const address = searchParams.get(RETURN_ADDRESS_PARAMETER) ?? ''

  const isSignInAddress = address.startsWith(ROUTES.SIGN_IN)

  if (!isInnerAddress(address) || isSignInAddress) return ROUTES.HOME

  return address
}

export function getSignInAddress(returnAddress: string) {
  const query = new URLSearchParams({
    [RETURN_ADDRESS_PARAMETER]: returnAddress,
  })

  return `${ROUTES.SIGN_IN}?${query}`
}
