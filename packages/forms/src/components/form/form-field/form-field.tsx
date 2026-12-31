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
import { DateTimeField } from '../date-time-field'
import { SelectField } from '../select-field'

export function FormField<Values extends FieldValues>({
  field,
  form,
}: FormFieldProps<Values>) {
  if (field.type === FIELD_TYPE.SELECT) {
    return <SelectField field={field} form={form} />
  }

  if (field.type === FIELD_TYPE.DATE_TIME) {
    return <DateTimeField field={field} form={form} />
  }

  const fieldProps = {
    ...form.register(field.name, {
      validate: (value, values) => checkField(field, value, values) ?? true,
      onChange: () => form.passOnEdit(field.name),
    }),
    error: form.getError(field),
    disabled: form.isDisabled,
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
    case FIELD_TYPE.COLOR:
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
