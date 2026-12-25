import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { ControlSize } from './control.types'

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'children'
> {
  label: ReactNode
  error?: string
  size?: ControlSize
}
