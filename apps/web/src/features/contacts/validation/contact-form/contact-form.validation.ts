import {
  FIELD_ERROR_CODE,
  MESSAGE_MAX_LENGTH,
  NAME_MAX_LENGTH,
  UNQUOTED_ASCII_PATTERN,
  type FieldErrorCode,
} from '@swoosh/shared'
import { checkEmail, keepFailed, type FormValues } from '@/shared/forms'

function checkRequiredText(
  text: string,
  maxLength: number,
): FieldErrorCode | undefined {
  const { length } = text.trim()

  if (!length) return FIELD_ERROR_CODE.REQUIRED

  if (length > maxLength) return FIELD_ERROR_CODE.TOO_LONG
}

function checkReplyEmail(email: string): FieldErrorCode | undefined {
  const code = checkEmail(email)

  if (code) return code

  if (!UNQUOTED_ASCII_PATTERN.test(email.trim())) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkContactForm(values: FormValues) {
  const { name = '', email = '', message = '' } = values

  return keepFailed({
    name: checkRequiredText(name, NAME_MAX_LENGTH),
    email: checkReplyEmail(email),
    message: checkRequiredText(message, MESSAGE_MAX_LENGTH),
  })
}
