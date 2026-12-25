import type { ComponentPropsWithRef } from 'react'
import type { FieldLook } from './field.types'

export interface TextareaProps
  extends FieldLook, ComponentPropsWithRef<'textarea'> {}
