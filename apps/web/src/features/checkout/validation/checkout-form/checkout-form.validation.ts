import {
  FIELD_ERROR_CODE,
  MESSAGE_MAX_LENGTH,
  NAME_PART_MAX_LENGTH,
  type FieldErrorCode,
} from '@swoosh/shared'
import {
  checkConsent,
  checkEmail,
  checkPassword,
  checkPhone,
  keepFailed,
  type FormValues,
} from '@/shared/forms'

function checkNamePart(name = ''): FieldErrorCode | undefined {
  const trimmedName = name.trim()

  if (!trimmedName) return FIELD_ERROR_CODE.REQUIRED

  if (trimmedName.length > NAME_PART_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

function checkRequiredPhone(phone = '') {
  if (!phone) return FIELD_ERROR_CODE.REQUIRED

  return checkPhone(phone)
}

function checkComment(comment = ''): FieldErrorCode | undefined {
  if (comment.trim().length > MESSAGE_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkCheckoutForm(values: FormValues) {
  const { firstName, lastName, email, phone, comment, consent } = values
  const { createAccount, password } = values

  return keepFailed({
    firstName: checkNamePart(firstName),
    lastName: checkNamePart(lastName),
    email: checkEmail(email),
    phone: checkRequiredPhone(phone),
    password: createAccount ? checkPassword(password) : undefined,
    comment: checkComment(comment),
    consent: checkConsent(consent),
  })
}
