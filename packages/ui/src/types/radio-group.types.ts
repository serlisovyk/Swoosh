import type { ChangeEventHandler, ReactNode } from 'react'

export interface RadioOption {
  value: string
  label: string
  content?: ReactNode
}

export interface RadioGroupProps {
  label: string
  isLabelHidden?: boolean
  name: string
  options: RadioOption[]
  defaultValue?: string
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string | undefined
  onChange?: ChangeEventHandler<HTMLInputElement>
}

export interface RadioButtonProps {
  name: string
  option: RadioOption
  defaultChecked: boolean
  onChange: ChangeEventHandler<HTMLInputElement> | undefined
}
