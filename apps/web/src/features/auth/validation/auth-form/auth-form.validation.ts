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
import type { FormValues } from '@/shared/forms'
import { EMAIL_PATTERN } from '../../constants'

function checkEmail(email = ''): FieldErrorCode | undefined {
  const address = email.trim()

  if (!address) return FIELD_ERROR_CODE.REQUIRED

  if (address.length > EMAIL_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

  if (!EMAIL_PATTERN.test(address)) return FIELD_ERROR_CODE.INVALID
}

function checkPassword(password = ''): FieldErrorCode | undefined {
  if (!password) return FIELD_ERROR_CODE.REQUIRED

  if (password.length < PASSWORD_MIN_LENGTH) return FIELD_ERROR_CODE.TOO_SHORT

  if (password.length > PASSWORD_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

function checkName(name = ''): FieldErrorCode | undefined {
  if (name.trim().length > NAME_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

function checkPhone(phone = ''): FieldErrorCode | undefined {
  if (phone && !PHONE_PATTERN.test(phone)) return FIELD_ERROR_CODE.INVALID
}

function checkRepeatedPassword(
  repeatPassword = '',
  password = '',
): FieldErrorCode | undefined {
  if (!repeatPassword) return FIELD_ERROR_CODE.REQUIRED

  if (repeatPassword !== password) return FIELD_ERROR_CODE.INVALID
}

function checkConsent(consent = ''): FieldErrorCode | undefined {
  if (!consent) return FIELD_ERROR_CODE.REQUIRED
}

function keepFailed(checks: Record<string, FieldErrorCode | undefined>) {
  const errors: FieldErrors = {}

  for (const [field, code] of Object.entries(checks)) {
    if (code) errors[field] = code
  }

  return errors
}

export function checkLoginForm({ email, password }: FormValues) {
  return keepFailed({
    email: checkEmail(email),
    password: checkPassword(password),
  })
}

export function checkRegisterForm(values: FormValues) {
  const { email, name, phone, password, repeatPassword, consent } = values

  return keepFailed({
    email: checkEmail(email),
    name: checkName(name),
    phone: checkPhone(phone),
    password: checkPassword(password),
    repeatPassword: checkRepeatedPassword(repeatPassword, password),
    consent: checkConsent(consent),
  })
}
