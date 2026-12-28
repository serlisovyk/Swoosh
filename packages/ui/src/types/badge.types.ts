import type { ReactNode } from 'react'

export type BadgeVariant =
  | 'black'
  | 'blue'
  | 'purple'
  | 'orange'
  | 'frost'
  | 'blueOutline'
  | 'orangeOutline'
  | 'greenOutline'
  | 'redOutline'

export interface BadgeProps {
  variant: BadgeVariant
  children: ReactNode
}
