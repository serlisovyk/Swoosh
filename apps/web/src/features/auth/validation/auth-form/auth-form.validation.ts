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

function checkConsent(consent = ''): FieldErrorCode | undefined {
  if (!consent) return FIELD_ERROR_CODE.REQUIRED
}

export function checkLoginForm({ email, password }: FormValues) {
  return keepFailed({
    email: checkEmail(email),
    password: checkPassword(password),
  })
}

export function checkForgotPasswordForm({ email }: FormValues) {
  return keepFailed({ email: checkEmail(email) })
}

export function checkResetPasswordForm({
  password,
  repeatPassword,
}: FormValues) {
  return keepFailed({
    password: checkPassword(password),
    repeatPassword: checkRepeatedPassword(repeatPassword, password),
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
