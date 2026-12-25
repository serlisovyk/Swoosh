import type { ComponentPropsWithRef, ReactNode } from 'react'

export type FieldVariant = 'box' | 'line'

export interface FieldLook {
  label: string
  error?: string
  variant?: FieldVariant
}

export interface FieldProps extends FieldLook {
  inputId: string
  isRequired?: boolean | undefined
  className?: string | undefined
  children: ReactNode
}

export type ControlAria = Pick<
  ComponentPropsWithRef<'input'>,
  'aria-invalid' | 'aria-describedby'
>
