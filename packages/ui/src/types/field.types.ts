import type { ComponentPropsWithRef, ReactNode } from 'react'

export type FieldVariant = 'box' | 'line'

export type InputVariant = FieldVariant | 'dark'

export type ControlAria = Pick<
  ComponentPropsWithRef<'input'>,
  'aria-invalid' | 'aria-describedby'
>

export interface FieldLook {
  label: string
  error?: string
  variant?: FieldVariant
}

export interface FieldProps extends Omit<FieldLook, 'variant'> {
  variant?: InputVariant
  inputId: string
  isRequired?: boolean | undefined
  className?: string | undefined
  children: ReactNode
}

export interface FieldErrorProps {
  inputId: string
  children: ReactNode
}
