import type { FieldPath, FieldValues, PathValue } from 'react-hook-form'

export function isTextValue<
  Values extends FieldValues,
  Name extends FieldPath<Values>,
>(value: unknown): value is PathValue<Values, Name> {
  return typeof value === 'string'
}
