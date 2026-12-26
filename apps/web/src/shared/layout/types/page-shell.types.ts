import type { PropsWithChildren, ReactNode } from 'react'
import type { FooterProps } from './footer.types'

export interface HeaderProps {
  catalogMenu?: ReactNode
  cartLink?: ReactNode
}

export interface PageShellProps
  extends PropsWithChildren, HeaderProps, FooterProps {}
