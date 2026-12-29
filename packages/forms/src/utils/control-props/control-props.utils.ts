import type { FieldRules } from '../../types'

export function getControlProps<Field extends FieldRules>(field: Field) {
  const {
    type,
    check,
    messages,
    visibleWhen,
    follows,
    isAnyLength,
    ...controlProps
  } = field

  return controlProps
}
