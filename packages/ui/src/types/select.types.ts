import type { ReactNode } from 'react'

export type SelectVariant = 'box' | 'plain'

export type SelectProps = SingleSelectProps | MultipleSelectProps

export interface SelectOption {
  value: string
  label: string
  addon?: ReactNode
}

export interface SelectLook {
  label: string
  options: SelectOption[]
  name?: string
  placeholder?: string
  error?: string
  required?: boolean
  disabled?: boolean
  variant?: SelectVariant
  isLabelInline?: boolean
  className?: string | undefined
}

export interface SingleSelectProps extends SelectLook {
  isMultiple?: false
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export interface MultipleSelectProps extends SelectLook {
  isMultiple: true
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

export interface SelectOptionProps {
  id: string
  option: SelectOption
  isChosen: boolean
  isActive: boolean
  onClick: () => void
}
