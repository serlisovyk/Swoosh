import { FIELD_ERROR_CODE, type FieldErrorCode } from '@swoosh/shared'
import {
  checkEmail,
  checkName,
  checkPassword,
  checkPhone,
  checkRepeatedPassword,
  keepFailed,
  type FormValues,
} from '@/shared/forms'

function checkCurrentPassword(password = ''): FieldErrorCode | undefined {
  if (!password) return FIELD_ERROR_CODE.REQUIRED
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
    repeatPassword: checkRepeatedPassword(repeatPassword, password),
  })
}
