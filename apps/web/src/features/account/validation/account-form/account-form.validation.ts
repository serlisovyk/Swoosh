import {
  ADDRESS_MAX_LENGTH,
  FIELD_ERROR_CODE,
  type FieldErrorCode,
} from '@swoosh/shared'
import {
  checkEmail,
  checkName,
  checkPassword,
  checkPhone,
  checkRepeatedPassword,
  keepFailed,
  type FormValues,
} from '@/shared/forms'
import { ADDRESS_FIELDS } from '../../constants'

function checkAddressField(value = ''): FieldErrorCode | undefined {
  if (value.trim().length > ADDRESS_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
}

function checkCurrentPassword(password = ''): FieldErrorCode | undefined {
  if (!password) return FIELD_ERROR_CODE.REQUIRED
}

export function checkAddressForm(values: FormValues) {
  const checks: Record<string, FieldErrorCode | undefined> = {}

  for (const field of ADDRESS_FIELDS) {
    checks[field] = checkAddressField(values[field])
  }

  return keepFailed(checks)
}

export function checkProfileForm({ name, phone }: FormValues) {
  return keepFailed({
    name: checkName(name),
    phone: checkPhone(phone),
  })
}

export function checkEmailChangeForm({ email, currentPassword }: FormValues) {
  return keepFailed({
    email: checkEmail(email),
    currentPassword: checkCurrentPassword(currentPassword),
  })
}

export function checkPasswordChangeForm(values: FormValues) {
  const { currentPassword, password, repeatPassword } = values

  return keepFailed({
    currentPassword: checkCurrentPassword(currentPassword),
    password: checkPassword(password),
    repeatPassword: checkRepeatedPassword(repeatPassword, { password }),
  })
}
