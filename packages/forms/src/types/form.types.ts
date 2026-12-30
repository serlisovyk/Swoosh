import type { ComponentProps, Ref } from 'react'
import type { TurnstileInstance } from '@marsidev/react-turnstile'
import type {
  Control,
  DefaultValues,
  FieldPath,
  FieldValues,
  UseFormRegister,
} from 'react-hook-form'
import type { FieldErrors } from '@swoosh/shared'
import type { Button } from '@swoosh/ui'
import type {
  ContentOfValues,
  FieldSchema,
  FormItem,
  SelectFieldSchema,
} from './field.types'

export interface FormRefusal {
  message: string
  fields?: FieldErrors
}

export interface SubmitLook {
  submitLabel: string
  submitIcon?: ComponentProps<typeof Button>['icon']
  submitVariant?: ComponentProps<typeof Button>['variant']
  submitClassName?: string | undefined
}

export interface FormProps<Values extends FieldValues> extends SubmitLook {
  fields: FormItem<Values>[]
  onSubmit: (
    values: Values,
    captchaToken: string,
  ) => Promise<FormRefusal | undefined>
  defaultValues?: DefaultValues<Values>
  captchaSiteKey?: string
  className?: string | undefined
  'aria-label'?: string
}

export interface CaptchaProps {
  ref: Ref<TurnstileInstance>
  siteKey: string
}

export interface FormEndProps extends SubmitLook {
  captchaRef: Ref<TurnstileInstance>
  captchaSiteKey: string | undefined
  failureMessage: string | undefined
  isSubmitting: boolean
}

export interface FormParts<Values extends FieldValues> {
  control: Control<Values>
  register: UseFormRegister<Values>
  getError: (field: FieldSchema<Values>) => string | undefined
  passOnEdit: (name: FieldPath<Values>) => void
  end: FormEndProps
}

export interface FormItemViewProps<Values extends FieldValues> {
  item: FormItem<Values>
  form: FormParts<Values>
}

export interface FormFieldProps<Values extends FieldValues> {
  field: FieldSchema<Values>
  form: FormParts<Values>
}

export interface SelectFieldProps<Values extends FieldValues> {
  field: SelectFieldSchema<Values>
  form: FormParts<Values>
}

export interface ComputedContentProps<Values extends FieldValues> {
  content: ContentOfValues<Values>
  control: Control<Values>
}
