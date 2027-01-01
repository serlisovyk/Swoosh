import type { ComponentProps, ReactNode } from 'react'
import type {
  DeepPartial,
  FieldArray,
  FieldArrayPath,
  FieldPathByValue,
  FieldValues,
} from 'react-hook-form'
import type { FieldErrorCode } from '@swoosh/shared'
import type { Input, Select, Textarea } from '@swoosh/ui'
import type { FIELD_TYPE } from '../constants'

export type CodeMessages = Partial<Record<FieldErrorCode, string>>

export type FieldType = (typeof FIELD_TYPE)[keyof typeof FIELD_TYPE]

export type TextFieldType = typeof FIELD_TYPE.TEXT | typeof FIELD_TYPE.EMAIL

export type FieldVariant = ComponentProps<typeof Input>['variant']

export type ListItem<Values extends FieldValues> = FieldArray<
  Values,
  FieldArrayPath<Values>
>

export type FieldSchema<Values extends FieldValues> =
  | TextFieldSchema<Values>
  | PasswordFieldSchema<Values>
  | PhoneFieldSchema<Values>
  | TextareaFieldSchema<Values>
  | SelectFieldSchema<Values>
  | ColorFieldSchema<Values>
  | DateTimeFieldSchema<Values>
  | CheckboxFieldSchema<Values>
  | RadioFieldSchema<Values>
  | RatingFieldSchema<Values>

export type FormItem<Values extends FieldValues> =
  | FieldSchema<Values>
  | FormContent<Values>
  | FormGroup<Values>
  | ListFieldSchema<Values>
  | FormSubmit

export type ContentOfValues<Values extends FieldValues> = (
  values: Values | DeepPartial<Values>,
) => ReactNode

export interface RepeatedPassword {
  password?: string
}

export interface BaseFieldSchema<Values extends FieldValues, Value> {
  name: FieldPathByValue<Values, Value | null | undefined>
  required?: boolean
  check?: (value: Value, values: Values) => FieldErrorCode | undefined
  messages?: CodeMessages
  className?: string | undefined
  visibleWhen?: (values: Values | DeepPartial<Values>) => boolean
}

export interface FieldRules {
  type: FieldType
  check?: unknown
  messages?: CodeMessages
  visibleWhen?: unknown
  follows?: unknown
  isAnyLength?: boolean
}

export interface TextFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: TextFieldType
  label: string
  placeholder?: string
  autoComplete?: string
  autoFocus?: boolean
  variant?: FieldVariant
  follows?: FollowedField<Values>
  hint?: string | undefined
  'aria-label'?: string
  'aria-describedby'?: string
}

export interface FollowedField<Values extends FieldValues> {
  name: FieldPathByValue<Values, string | null | undefined>
  toValue: (value: string) => string
}

export interface PasswordFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.PASSWORD
  label: string
  placeholder?: string
  autoComplete?: string
  isAnyLength?: boolean
}

export interface PhoneFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.PHONE
  label: string
  placeholder?: string
}

export interface TextareaFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.TEXTAREA
  label: string
  placeholder?: string
  rows?: number
  variant?: ComponentProps<typeof Textarea>['variant']
  'aria-describedby'?: string
}

export interface SelectFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.SELECT
  label: string
  options: ComponentProps<typeof Select>['options']
  placeholder?: string
}

export interface ColorFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.COLOR
  label: string
  'aria-label'?: string
}

export interface DateTimeFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.DATE_TIME
  label: string
}

export interface CheckboxFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, boolean> {
  type: typeof FIELD_TYPE.CHECKBOX
  label: ReactNode
}

export interface RadioFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.RADIO
  label: string
  isLabelHidden?: boolean
  options: RadioFieldOption<Values>[]
}

export interface RadioFieldOption<Values extends FieldValues> {
  value: string
  label: string
  field?: FieldSchema<Values>
}

export interface RatingFieldSchema<
  Values extends FieldValues,
> extends BaseFieldSchema<Values, string> {
  type: typeof FIELD_TYPE.RATING
  label: string
}

export interface FormContent<Values extends FieldValues> {
  type: typeof FIELD_TYPE.CONTENT
  key: string
  content: ReactNode | ContentOfValues<Values>
}

export interface FormGroup<Values extends FieldValues> {
  type: typeof FIELD_TYPE.GROUP
  key: string
  className?: string | undefined
  'aria-label'?: string
  fields: FormItem<Values>[]
}

export interface ListItemContext<Values extends FieldValues> {
  index: number
  item: ListItem<Values>
  items: ListItem<Values>[]
}

export interface ListFieldSchema<Values extends FieldValues> {
  type: typeof FIELD_TYPE.LIST
  name: FieldArrayPath<Values>
  addLabel: string
  maxItems?: number
  createItem: (items: ListItem<Values>[]) => ListItem<Values>
  createFields: (context: ListItemContext<Values>) => FieldSchema<Values>[]
  getRemoveLabel: (context: ListItemContext<Values>) => string
  getRemovalReason?: (context: ListItemContext<Values>) => string | undefined
  className?: string | undefined
  itemClassName?: string | undefined
}

export interface FormSubmit {
  type: typeof FIELD_TYPE.SUBMIT
  key: string
}
