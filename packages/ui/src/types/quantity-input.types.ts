import type { MouseEventHandler } from 'react'
import type { ControlSize } from './control.types'
import type { IconName } from './icon.types'

export type QuantityOptions = Omit<QuantityInputProps, 'label' | 'size'>

export interface QuantityInputProps {
  label: string
  value: number
  max?: number
  size?: ControlSize
  onValueChange: (value: number) => void
}

export interface QuantityButtonProps {
  icon: IconName
  label: string
  isAtLimit: boolean
  onClick: MouseEventHandler<HTMLButtonElement>
}
