'use client'

import { useWatch, type FieldValues } from 'react-hook-form'
import type { FormFieldProps } from '../../../types'
import { FormField } from '../form-field'

export function ConditionalField<Values extends FieldValues>({
  field,
  form,
}: FormFieldProps<Values>) {
  const values = useWatch({ control: form.control })

  if (!field.visibleWhen?.(values)) return

  return <FormField field={field} form={form} />
}
