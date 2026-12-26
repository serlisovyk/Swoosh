import type { PropsWithChildren, ReactNode } from 'react'

export interface HeaderProps {
  catalogMenu?: ReactNode
  cartLink?: ReactNode
}

export interface PageShellProps extends PropsWithChildren, HeaderProps {}
