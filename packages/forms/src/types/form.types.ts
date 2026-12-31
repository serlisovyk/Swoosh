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
  DateTimeFieldSchema,
  FieldSchema,
  FormItem,
  ListFieldSchema,
  SelectFieldSchema,
} from './field.types'

export interface FormRefusal {
  message: string
  fields?: FieldErrors
}

export interface SubmitAction {
  value: string
  label: string
  variant?: ComponentProps<typeof Button>['variant']
}

export interface FormSaved<Values extends FieldValues> {
  savedValues: Values
}

export interface SubmitLook {
  submitLabel: string
  submitIcon?: ComponentProps<typeof Button>['icon']
  submitVariant?: ComponentProps<typeof Button>['variant']
  submitClassName?: string | undefined
  submitActions?: SubmitAction[] | undefined
}

export interface FormProps<Values extends FieldValues> extends SubmitLook {
  fields: FormItem<Values>[]
  onSubmit: (
    values: Values,
    captchaToken: string,
    action?: string,
  ) => Promise<FormRefusal | FormSaved<Values> | undefined>
  defaultValues?: DefaultValues<Values>
  captchaSiteKey?: string
  disabled?: boolean | undefined
  isBusy?: boolean | undefined
  onDirtyChange?: ((isDirty: boolean) => void) | undefined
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
  isDisabled: boolean
  isBusy: boolean
  onAction: (action: string) => void
}

export interface FormParts<Values extends FieldValues> {
  control: Control<Values>
  register: UseFormRegister<Values>
  getError: (field: FieldSchema<Values>) => string | undefined
  isDisabled: boolean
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

export interface DateTimeFieldProps<Values extends FieldValues> {
  field: DateTimeFieldSchema<Values>
  form: FormParts<Values>
}

export interface ListFieldProps<Values extends FieldValues> {
  list: ListFieldSchema<Values>
  form: FormParts<Values>
}

export interface ListRowProps<Values extends FieldValues> {
  fields: FieldSchema<Values>[]
  form: FormParts<Values>
  removeLabel: string
  removalReason: string | undefined
  className: string | undefined
  onRemove: () => void
}

export interface ComputedContentProps<Values extends FieldValues> {
  content: ContentOfValues<Values>
  control: Control<Values>
}
