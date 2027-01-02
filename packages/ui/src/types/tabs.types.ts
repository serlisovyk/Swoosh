import type { KeyboardEventHandler, MouseEventHandler, ReactNode } from 'react'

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

export interface TabPanelProps {
  baseId: string
  tab: TabItem
  isSelected: boolean
}

export interface TabButtonProps extends TabPanelProps {
  onClick: MouseEventHandler<HTMLButtonElement>
  onKeyDown: KeyboardEventHandler<HTMLButtonElement>
}
