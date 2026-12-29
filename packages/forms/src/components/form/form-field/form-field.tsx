import type { FieldValues } from 'react-hook-form'
import {
  Checkbox,
  Input,
  PasswordInput,
  PhoneInput,
  RadioGroup,
  RatingInput,
  Textarea,
} from '@swoosh/ui'
import { checkField, getControlProps } from '../../../utils'
import { FIELD_TYPE } from '../../../constants'
import type { FormFieldProps, RadioFieldOption } from '../../../types'

export function FormField<Values extends FieldValues>({
  field,
  form,
}: FormFieldProps<Values>) {
  const fieldProps = {
    ...form.register(field.name, {
      validate: (value, values) => checkField(field, value, values) ?? true,
      onChange: () => form.passOnEdit(field.name),
    }),
    error: form.getError(field),
  }

  function toRadioOption({
    field: optionField,
    ...option
  }: RadioFieldOption<Values>) {
    const content = optionField && <FormField field={optionField} form={form} />

    return { ...option, content }
  }

  switch (field.type) {
    case FIELD_TYPE.TEXT:
    case FIELD_TYPE.EMAIL:
      return (
        <Input {...getControlProps(field)} {...fieldProps} type={field.type} />
      )
    case FIELD_TYPE.PASSWORD:
      return <PasswordInput {...getControlProps(field)} {...fieldProps} />
    case FIELD_TYPE.PHONE:
      return <PhoneInput {...getControlProps(field)} {...fieldProps} />
    case FIELD_TYPE.TEXTAREA:
      return <Textarea {...getControlProps(field)} {...fieldProps} />
    case FIELD_TYPE.CHECKBOX:
      return <Checkbox {...getControlProps(field)} {...fieldProps} />
    case FIELD_TYPE.RADIO:
      return (
        <RadioGroup
          {...getControlProps(field)}
          {...fieldProps}
          options={field.options.map(toRadioOption)}
        />
      )
    case FIELD_TYPE.RATING:
      return <RatingInput {...getControlProps(field)} {...fieldProps} />
  }
}
