import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { NUL_CHARACTER } from './validation.constants'

export function findNulFields(value: unknown, parentPath = ''): FieldErrors {
  const fields: FieldErrors = {}

  if (typeof value !== 'object' || value === null) return fields

  for (const [property, nested] of Object.entries(value)) {
    const path = `${parentPath}${property}`
    const hasNul = typeof nested === 'string' && nested.includes(NUL_CHARACTER)

    if (hasNul) fields[path] = FIELD_ERROR_CODE.INVALID

    Object.assign(fields, findNulFields(nested, `${path}.`))
  }

  return fields
}
