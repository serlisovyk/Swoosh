import { ROUTES } from '@/shared/config'

export const RETURN_ADDRESS_PARAMETER = 'returnTo'

export const RETURN_ADDRESS_PATTERN = /^(?!.*\/\/)\/[^\\\p{Cc}]*$/u

export const PAGES_WITHOUT_RETURN = [
  ROUTES.SIGN_IN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
]
