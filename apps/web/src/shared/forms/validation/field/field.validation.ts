import {
  EMAIL_MAX_LENGTH,
  FIELD_ERROR_CODE,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_PATTERN,
  type FieldErrorCode,
  type FieldErrors,
} from '@swoosh/shared'
import { EMAIL_PATTERN } from '../../constants'
import type { RepeatedPassword } from '../../types'

export function checkEmail(email = ''): FieldErrorCode | undefined {
  const address = email.trim()

  if (!address) return FIELD_ERROR_CODE.REQUIRED

  if (address.length > EMAIL_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

  if (!EMAIL_PATTERN.test(address)) return FIELD_ERROR_CODE.INVALID
}

export function checkPassword(password = ''): FieldErrorCode | undefined {
  if (!password) return FIELD_ERROR_CODE.REQUIRED

  if (password.length < PASSWORD_MIN_LENGTH) return FIELD_ERROR_CODE.TOO_SHORT

  if (password.length > PASSWORD_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

export function checkName(name = ''): FieldErrorCode | undefined {
  if (name.trim().length > NAME_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

export function checkPhone(phone = ''): FieldErrorCode | undefined {
  if (phone && !PHONE_PATTERN.test(phone)) return FIELD_ERROR_CODE.INVALID
}

export function checkRepeatedPassword(
  repeatPassword = '',
  { password }: RepeatedPassword,
): FieldErrorCode | undefined {
  if (!repeatPassword) return FIELD_ERROR_CODE.REQUIRED

  if (repeatPassword !== password) return FIELD_ERROR_CODE.INVALID
}

export function checkConsent(consent = ''): FieldErrorCode | undefined {
  if (!consent) return FIELD_ERROR_CODE.REQUIRED
}

export function keepFailed(checks: Record<string, FieldErrorCode | undefined>) {
  const errors: FieldErrors = {}

  for (const [field, code] of Object.entries(checks)) {
    if (code) errors[field] = code
  }

  return errors
}
