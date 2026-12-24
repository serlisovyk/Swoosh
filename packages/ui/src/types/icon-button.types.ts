import type { ComponentPropsWithRef, ComponentType } from 'react'
import type { LinkProps } from './button.types'
import type { IconName } from './icon.types'

export interface IconButtonLook {
  icon: IconName
  count?: number
  'aria-label': string
}

export interface IconButtonProps
  extends
    IconButtonLook,
    Omit<ComponentPropsWithRef<'button'>, 'children' | 'aria-label'> {}

export interface IconButtonContentProps {
  icon: IconName
  count: number
}

export interface IconButtonLinkProps
  extends IconButtonLook, Omit<LinkProps, 'children' | 'aria-label'> {
  as?: 'a' | ComponentType<LinkProps>
}
