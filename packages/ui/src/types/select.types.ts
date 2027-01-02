export type SelectVariant = 'box' | 'plain'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps {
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
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export interface SelectOptionProps {
  id: string
  option: SelectOption
  isChosen: boolean
  isActive: boolean
  onClick: () => void
}
