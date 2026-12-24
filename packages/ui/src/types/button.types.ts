import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { IconName } from './icon.types'

export type ButtonVariant = 'black' | 'orange' | 'outline'

export interface ButtonLook {
  variant?: ButtonVariant
  icon?: IconName
}

export interface ButtonProps
  extends ButtonLook, ComponentPropsWithRef<'button'> {}

export interface ButtonContentProps {
  icon: IconName | undefined
  children: ReactNode
}
