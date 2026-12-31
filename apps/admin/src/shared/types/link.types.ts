import type { ComponentPropsWithRef } from 'react'

export interface AppLinkProps extends ComponentPropsWithRef<'a'> {
  href: string
}

export interface SiteLinkProps extends Omit<AppLinkProps, 'href'> {
  path: string
}
