import { useSession } from '@/shared/session'
import { ACCOUNT_LINK, SIGN_IN_LINK } from '../constants'

export function useAccountLink() {
  const { isLoggedIn } = useSession()

  if (isLoggedIn) return ACCOUNT_LINK

  return SIGN_IN_LINK
}
