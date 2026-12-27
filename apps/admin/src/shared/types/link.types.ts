import type { ComponentPropsWithRef } from 'react'

export interface AppLinkProps extends ComponentPropsWithRef<'a'> {
  href: string
}
