import type { ComponentProps, ReactNode } from 'react'
import type { FieldPathByValue, FieldValues } from 'react-hook-form'
import type { FieldErrorCode } from '@swoosh/shared'
import type { RadioGroup } from '@swoosh/ui'

export type CodeMessages = Partial<Record<FieldErrorCode, string>>

export type TextFieldType = 'text' | 'email' | 'password'

export type FieldSchema<Values extends FieldValues> =
  | TextFieldSchema<Values>
  | PhoneFieldSchema<Values>
  | TextareaFieldSchema<Values>
  | CheckboxFieldSchema<Values>
  | RadioFieldSchema<Values>

export type FormItem<Values extends FieldValues> =
  | FieldSchema<Values>
  | FormContent

export interface BaseFieldSchema<Values extends FieldValues, Value> {
  name: FieldPathByValue<Values, Value | null | undefined>
  required?: boolean
  check?: (value: Value, values: Values) => FieldErrorCode | undefined
  messages?: CodeMessages
}

export interface TextFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: TextFieldType
  label: string
  placeholder?: string
  autoComplete?: string
}

export interface PhoneFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: 'phone'
  label: string
  placeholder?: string
}

export interface TextareaFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: 'textarea'
  label: string
  placeholder?: string
  rows?: number
}

export interface CheckboxFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, boolean> {
  type: 'checkbox'
  label: ReactNode
}

export interface RadioFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: 'radio'
  label: string
  options: ComponentProps<typeof RadioGroup>['options']
}

export interface FormContent {
  type: 'content'
  key: string
  content: ReactNode
}
