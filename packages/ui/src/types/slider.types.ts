import type { ReactNode } from 'react'
import type { IconName } from './icon.types'

export interface SliderProps {
  'aria-label': string
  heading?: ReactNode
  hasArrows?: boolean
  hasDashes?: boolean
  className?: string
  children: ReactNode
}

export interface SliderArrowProps {
  icon: IconName
  label: string
  listId: string
  isAtEdge: boolean
  onClick: () => void
}
