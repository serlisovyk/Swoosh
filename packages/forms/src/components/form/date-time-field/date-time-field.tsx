'use client'

import { useId } from 'react'
import type { FieldValues } from 'react-hook-form'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { Input } from '@swoosh/ui'
import { checkField, getControlProps } from '../../../utils'
import type { DateTimeFieldProps } from '../../../types'

export function DateTimeField<Values extends FieldValues>({
  field,
  form,
}: DateTimeFieldProps<Values>) {
  const inputId = useId()

  function validate(value: unknown, values: Values) {
    const input = document.getElementById(inputId)

    const isHalfTyped =
      input instanceof HTMLInputElement && input.validity.badInput

    if (isHalfTyped) return FIELD_ERROR_CODE.REQUIRED

    return checkField(field, value, values) ?? true
  }

  return (
    <Input
      {...getControlProps(field)}
      {...form.register(field.name, {
        validate,
        onChange: () => form.passOnEdit(field.name),
      })}
      type={field.type}
      id={inputId}
      error={form.getError(field)}
      disabled={form.isDisabled}
    />
  )
}
