import type { FieldErrors } from '@swoosh/shared'
import { DEFAULT_FIELD_MESSAGE, SECRET_FIELDS } from '../../constants'
import type { FieldMessages, FormValues } from '../../types'

export function readFormValues(formData: FormData) {
  const values: FormValues = {}

  for (const [field, value] of formData) {
    if (typeof value === 'string') values[field] = value
  }

  return values
}

export function omitSecretFields(values: FormValues): FormValues {
  const entries = Object.entries(values)
  const kept = entries.filter(([field]) => !SECRET_FIELDS.includes(field))

  return Object.fromEntries(kept)
}

export function toFieldMessages(errors: FieldErrors, messages: FieldMessages) {
  const fieldMessages: Partial<Record<string, string>> = {}

  for (const [field, code] of Object.entries(errors)) {
    fieldMessages[field] = messages[field]?.[code] ?? DEFAULT_FIELD_MESSAGE
  }

  return fieldMessages
}
