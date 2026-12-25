import type { ComponentPropsWithRef, ReactNode } from 'react'
import type { IconName } from './icon.types'
import type { LinkComponent, LinkProps } from './link.types'

export type ButtonVariant = 'black' | 'orange' | 'outline'

export interface ButtonLook {
  variant?: ButtonVariant
  icon?: IconName
}

export interface ButtonProps
  extends ButtonLook, ComponentPropsWithRef<'button'> {
  isLoading?: boolean
}

export interface ButtonLinkProps extends ButtonLook, LinkProps {
  as?: LinkComponent
}

export interface ButtonContentProps {
  icon: IconName | undefined
  isLoading?: boolean
  children: ReactNode
}
