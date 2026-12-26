import type { FieldValues } from 'react-hook-form'
import {
  Checkbox,
  Input,
  PasswordInput,
  PhoneInput,
  RadioGroup,
  Textarea,
} from '@swoosh/ui'
import { checkField } from '../../../utils'
import type { FormFieldProps } from '../../../types'

export function FormField<Values extends FieldValues>({
  item,
  register,
  error,
}: FormFieldProps<Values>) {
  if (item.type === 'content') return item.content

  const control = register(item.name, {
    validate: (value, values) => checkField(item, value, values) ?? true,
  })

  const fieldProps = { ...control, required: item.required, error }

  switch (item.type) {
    case 'text':
    case 'email':
      return (
        <Input
          {...fieldProps}
          type={item.type}
          label={item.label}
          placeholder={item.placeholder}
          autoComplete={item.autoComplete}
        />
      )
    case 'password':
      return (
        <PasswordInput
          {...fieldProps}
          label={item.label}
          placeholder={item.placeholder}
          autoComplete={item.autoComplete}
        />
      )
    case 'phone':
      return (
        <PhoneInput
          {...fieldProps}
          label={item.label}
          placeholder={item.placeholder}
        />
      )
    case 'textarea':
      return (
        <Textarea
          {...fieldProps}
          label={item.label}
          placeholder={item.placeholder}
          rows={item.rows}
        />
      )
    case 'checkbox':
      return <Checkbox {...fieldProps} label={item.label} />
    case 'radio':
      return (
        <RadioGroup {...fieldProps} label={item.label} options={item.options} />
      )
  }
}
