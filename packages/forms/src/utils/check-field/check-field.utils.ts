import type { FieldValues } from 'react-hook-form'
import {
  EMAIL_MAX_LENGTH,
  FIELD_ERROR_CODE,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PHONE_PATTERN,
  type FieldErrorCode,
} from '@swoosh/shared'
import {
  DEFAULT_FIELD_MESSAGE,
  EMAIL_PATTERN,
  TYPE_MESSAGES,
} from '../../constants'
import type { FieldSchema } from '../../types'

function checkType(type: string, value: string): FieldErrorCode | undefined {
  if (type === 'email') {
    const address = value.trim()

    if (address.length > EMAIL_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

    if (!EMAIL_PATTERN.test(address)) return FIELD_ERROR_CODE.INVALID
  }

  if (type === 'password') {
    if (value.length < PASSWORD_MIN_LENGTH) return FIELD_ERROR_CODE.TOO_SHORT

    if (value.length > PASSWORD_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
  }

  if (type === 'phone' && !PHONE_PATTERN.test(value)) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkField<Values extends FieldValues>(
  field: FieldSchema<Values>,
  value: unknown,
  values: Values,
): FieldErrorCode | undefined {
  if (field.type === 'checkbox') {
    const isChecked = value === true

    if (field.required && !isChecked) return FIELD_ERROR_CODE.REQUIRED

    return field.check?.(isChecked, values)
  }

  const text = typeof value === 'string' ? value : ''
  const isEmpty = field.type === 'password' ? !text : !text.trim()

  if (field.required && isEmpty) return FIELD_ERROR_CODE.REQUIRED

  const code = field.check?.(text, values)

  if (code || isEmpty) return code

  return checkType(field.type, text)
}

export function getFieldMessage<Values extends FieldValues>(
  field: FieldSchema<Values>,
  code: string,
) {
  const messages: Partial<Record<string, string>> = {
    ...TYPE_MESSAGES[field.type],
    ...field.messages,
  }

  return messages[code] ?? DEFAULT_FIELD_MESSAGE
}
