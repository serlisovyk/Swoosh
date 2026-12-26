import type { MouseEventHandler } from 'react'
import type { ControlSize } from './control.types'
import type { IconName } from './icon.types'

export interface QuantityOptions {
  value: number | undefined
  defaultValue: number | undefined
  min: number
  max: number | undefined
  onValueChange: QuantityInputProps['onValueChange']
}

export interface QuantityInputProps {
  label: string
  name?: string
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  size?: ControlSize
  error?: string
  disabled?: boolean
  className?: string | undefined
  onValueChange?: (value: number) => void
}

export interface QuantityButtonProps {
  icon: IconName
  label: string
  isAtLimit: boolean
  disabled: boolean
  onClick: MouseEventHandler<HTMLButtonElement>
}
