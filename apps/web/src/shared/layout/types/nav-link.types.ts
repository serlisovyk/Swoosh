import type { ComponentPropsWithRef } from 'react'

export interface NavLinkProps extends ComponentPropsWithRef<'a'> {
  href: string
}
