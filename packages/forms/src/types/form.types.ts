import type { ComponentProps } from 'react'
import type {
  DefaultValues,
  FieldValues,
  UseFormRegister,
} from 'react-hook-form'
import type { FieldErrors } from '@swoosh/shared'
import type { Button } from '@swoosh/ui'
import type { FormItem } from './field.types'

export interface FormRefusal {
  message: string
  fields?: FieldErrors
}

export interface FormProps<Values extends FieldValues> {
  fields: FormItem<Values>[]
  onSubmit: (
    values: Values,
    captchaToken: string,
  ) => Promise<FormRefusal | undefined>
  submitLabel: string
  submitIcon?: ComponentProps<typeof Button>['icon']
  defaultValues?: DefaultValues<Values>
  className?: string | undefined
  'aria-label'?: string
}

export interface FormFieldProps<Values extends FieldValues> {
  item: FormItem<Values>
  register: UseFormRegister<Values>
  error: string | undefined
}
