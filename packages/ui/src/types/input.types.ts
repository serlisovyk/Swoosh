import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { FieldLook } from './field.types'

export interface InputProps extends FieldLook, ComponentPropsWithRef<'input'> {
  action?: ReactNode
}
