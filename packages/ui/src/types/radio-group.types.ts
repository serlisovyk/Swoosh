import type {
  ChangeEventHandler,
  FocusEventHandler,
  ReactNode,
  Ref,
} from 'react'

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
  ref?: Ref<HTMLInputElement>
  onChange?: ChangeEventHandler<HTMLInputElement>
  onBlur?: FocusEventHandler<HTMLInputElement>
}

export interface RadioButtonProps {
  name: string
  option: RadioOption
  defaultChecked: boolean
  ref: Ref<HTMLInputElement> | undefined
  onChange: ChangeEventHandler<HTMLInputElement> | undefined
  onBlur: FocusEventHandler<HTMLInputElement> | undefined
}
