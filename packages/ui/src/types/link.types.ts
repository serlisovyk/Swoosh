import type { ComponentPropsWithRef, ComponentType } from 'react'

export type LinkComponent = 'a' | ComponentType<LinkProps>

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  href: string
}
