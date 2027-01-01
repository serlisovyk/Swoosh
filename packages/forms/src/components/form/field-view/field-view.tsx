import type { FieldValues } from 'react-hook-form'
import type { FormFieldProps } from '../../../types'
import { ConditionalField } from '../conditional-field'
import { FormField } from '../form-field'

export function FieldView<Values extends FieldValues>({
  field,
  form,
}: FormFieldProps<Values>) {
  if (field.visibleWhen) return <ConditionalField field={field} form={form} />

  return <FormField field={field} form={form} />
}
