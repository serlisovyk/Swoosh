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
  FIELD_TYPE,
  TYPE_MESSAGES,
} from '../../constants'
import type { FieldSchema } from '../../types'

function checkType(type: string, value: string): FieldErrorCode | undefined {
  if (type === FIELD_TYPE.EMAIL) {
    const address = value.trim()

    if (address.length > EMAIL_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

    if (!EMAIL_PATTERN.test(address)) return FIELD_ERROR_CODE.INVALID
  }

  if (type === FIELD_TYPE.PASSWORD) {
    if (value.length < PASSWORD_MIN_LENGTH) return FIELD_ERROR_CODE.TOO_SHORT

    if (value.length > PASSWORD_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG
  }

  if (type === FIELD_TYPE.PHONE && !PHONE_PATTERN.test(value)) {
    return FIELD_ERROR_CODE.INVALID
  }
}

export function checkField<Values extends FieldValues>(
  field: FieldSchema<Values>,
  value: unknown,
  values: Values,
): FieldErrorCode | undefined {
  if (field.visibleWhen?.(values) === false) return

  if (field.type === FIELD_TYPE.CHECKBOX) {
    const isChecked = value === true

    if (field.required && !isChecked) return FIELD_ERROR_CODE.REQUIRED

    return field.check?.(isChecked, values)
  }

  const text = typeof value === 'string' ? value : ''
  const isEmpty = field.type === FIELD_TYPE.PASSWORD ? !text : !text.trim()

  if (field.required && isEmpty) return FIELD_ERROR_CODE.REQUIRED

  const code = field.check?.(text, values)

  const isUnmeasured = field.type === FIELD_TYPE.PASSWORD && field.isAnyLength

  if (code || isEmpty || isUnmeasured) return code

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
