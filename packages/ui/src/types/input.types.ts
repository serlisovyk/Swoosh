import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { FieldLook, InputVariant } from './field.types'

export interface InputProps
  extends Omit<FieldLook, 'variant'>, ComponentPropsWithRef<'input'> {
  variant?: InputVariant
  action?: ReactNode
  hint?: string | undefined
}

export interface PasswordInputProps extends Omit<
  InputProps,
  'type' | 'action'
> {}

export interface PhoneInputProps extends Omit<
  InputProps,
  'type' | 'maxLength'
> {}
