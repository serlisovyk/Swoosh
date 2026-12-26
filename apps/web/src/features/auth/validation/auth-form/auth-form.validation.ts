import {
  checkConsent,
  checkEmail,
  checkName,
  checkPassword,
  checkPhone,
  checkRepeatedPassword,
  keepFailed,
  type FormValues,
} from '@/shared/forms'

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
