import type { FieldPath, FieldValues, PathValue } from 'react-hook-form'
import type { ListItem } from '../../types'

export function isListValue<Values extends FieldValues>(
  value: unknown,
): value is ListItem<Values>[] {
  return Array.isArray(value)
}

export function isTextValue<
  Values extends FieldValues,
  Name extends FieldPath<Values>,
>(value: unknown): value is PathValue<Values, Name> {
  return typeof value === 'string'
}

export function isSingleValue<
  Values extends FieldValues,
  Name extends FieldPath<Values>,
>(value: unknown): value is PathValue<Values, Name> {
  return typeof value === 'string' || typeof value === 'boolean'
}
