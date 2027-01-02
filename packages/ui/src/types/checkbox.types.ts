import type { ComponentPropsWithRef, ReactNode } from 'react'

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'size' | 'children'
> {
  label: ReactNode
  error?: string
}
