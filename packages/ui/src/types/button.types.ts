import type { ComponentPropsWithRef, ComponentType, ReactNode } from 'react'
import type { IconName } from './icon.types'

export type ButtonVariant = 'black' | 'orange' | 'outline'

export interface ButtonLook {
  variant?: ButtonVariant
  icon?: IconName
}

export interface ButtonProps
  extends ButtonLook, ComponentPropsWithRef<'button'> {
  isLoading?: boolean
}

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  href: string
}

export interface ButtonLinkProps extends ButtonLook, LinkProps {
  as?: 'a' | ComponentType<LinkProps>
}

export interface ButtonContentProps {
  icon: IconName | undefined
  isLoading?: boolean
  children: ReactNode
}
