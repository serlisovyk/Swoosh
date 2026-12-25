import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { FieldLook } from './field.types'

export interface InputProps extends FieldLook, ComponentPropsWithRef<'input'> {
  action?: ReactNode
}

export interface PasswordInputProps extends Omit<
  InputProps,
  'type' | 'action'
> {}

export interface PhoneInputProps extends Omit<
  InputProps,
  'type' | 'maxLength'
> {}
