import type { ReactNode } from 'react'

export type TabsVariant = 'line' | 'framed'

export interface TabItem {
  id: string
  label: string
  content: ReactNode
}

export interface TabsProps {
  tabs: TabItem[]
  'aria-label': string
  variant?: TabsVariant
  className?: string | undefined
}
