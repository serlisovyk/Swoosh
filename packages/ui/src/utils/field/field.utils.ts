import type { ControlAria, FieldVariant } from '@ui/types'

export function getErrorId(inputId: string): string {
  return `${inputId}-error`
}

export function getControlAria(
  inputId: string,
  error: string | undefined,
  controlProps: ControlAria,
): ControlAria {
  const { 'aria-invalid': isInvalid, 'aria-describedby': describedBy } =
    controlProps

  if (!error) {
    return { 'aria-invalid': isInvalid, 'aria-describedby': describedBy }
  }

  const descriptionIds = [describedBy, getErrorId(inputId)]
    .filter(Boolean)
    .join(' ')

  return { 'aria-invalid': true, 'aria-describedby': descriptionIds }
}

export function getControlPlaceholder(
  variant: FieldVariant,
  placeholder: string | undefined,
): string | undefined {
  if (variant === 'line' && !placeholder) return ' '

  return placeholder
}
