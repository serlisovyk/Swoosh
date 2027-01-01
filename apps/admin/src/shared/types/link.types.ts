import type { ComponentPropsWithRef } from 'react'

export interface AppLinkProps extends ComponentPropsWithRef<'a'> {
  href: string
  preventScrollReset?: boolean
  state?: unknown
}

export interface SiteLinkProps extends Omit<AppLinkProps, 'href'> {
  path: string
}
