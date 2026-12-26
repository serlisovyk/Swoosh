import type { ReactNode } from 'react'
import type { IconName } from './icon.types'
import type { StepDirection } from './step.types'

export type SliderVariant = 'line' | 'round'

export interface SliderProps {
  'aria-label': string
  heading?: ReactNode
  variant?: SliderVariant
  hasArrows?: boolean
  hasDashes?: boolean
  className?: string | undefined
  children: ReactNode
}

export interface SliderArrowsProps {
  isRound: boolean
  listId: string
  stopCount: number
  position: number
  onStep: (direction: StepDirection) => void
}

export interface SliderArrowProps {
  icon: IconName
  label: string
  listId: string
  isAtEdge: boolean
  className: string | undefined
  onClick: () => void
}

export interface SliderDashesProps {
  stopCount: number
  position: number
}

export interface SliderDotsProps {
  listId: string
  stopCount: number
  position: number
  onSelect: (stop: number) => void
}
