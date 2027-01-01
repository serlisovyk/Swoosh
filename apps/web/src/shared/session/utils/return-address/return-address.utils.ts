import { isInnerAddress } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { PAGES_WITHOUT_RETURN, RETURN_ADDRESS_PARAMETER } from '../../constants'

export function readReturnAddress(searchParams: URLSearchParams) {
  const address = searchParams.get(RETURN_ADDRESS_PARAMETER) ?? ''

  if (!isInnerAddress(address)) return ROUTES.ACCOUNT

  const isWithoutReturn = PAGES_WITHOUT_RETURN.some((page) =>
    address.startsWith(page),
  )

  if (isWithoutReturn) return ROUTES.ACCOUNT

  return address
}

export function getSignInAddress(returnAddress: string) {
  const query = new URLSearchParams({
    [RETURN_ADDRESS_PARAMETER]: returnAddress,
  })

  return `${ROUTES.SIGN_IN}?${query}`
}
