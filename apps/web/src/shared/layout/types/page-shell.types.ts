import type { PropsWithChildren, ReactNode } from 'react'

export interface CatalogMenuSlotProps {
  catalogMenu?: ReactNode
}

export interface PageShellProps
  extends PropsWithChildren, CatalogMenuSlotProps {}
