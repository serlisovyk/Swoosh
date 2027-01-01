'use client'

import { useController, type FieldValues } from 'react-hook-form'
import { Select } from '@swoosh/ui'
import { checkField, getControlProps } from '../../../utils'
import type { SelectFieldProps } from '../../../types'

export function SelectField<Values extends FieldValues>({
  field,
  form,
}: SelectFieldProps<Values>) {
  const controller = useController({
    control: form.control,
    name: field.name,
    rules: {
      validate: (value, values) => checkField(field, value, values) ?? true,
    },
  })

  const { value, onChange } = controller.field

  const chosenValue = typeof value === 'string' ? value : ''

  function handleValueChange(nextValue: string) {
    onChange(nextValue)
    form.passOnEdit(field.name)
  }

  return (
    <Select
      {...getControlProps(field)}
      value={chosenValue}
      onValueChange={handleValueChange}
      error={form.getError(field)}
      disabled={form.isDisabled}
    />
  )
}
