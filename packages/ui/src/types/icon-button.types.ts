import type { ComponentPropsWithRef } from 'react'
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
