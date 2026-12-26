import type { ReactNode } from 'react'
import type { PAGE_GAP } from '@ui/constants'
import type { LinkComponent } from './link.types'

export type PageGap = (typeof PAGE_GAP)[keyof typeof PAGE_GAP]

export type PageSlot = number | PageGap

export type PaginationStepLabel = 'Back' | 'Next'

export type PaginationTarget = PaginationLinks | PaginationButtons

export type PaginationProps = PaginationLinksProps | PaginationButtonsProps

export interface PaginationLinks {
  getHref: (page: number) => string
  as?: LinkComponent
  onPageChange?: never
}

export interface PaginationButtons {
  onPageChange: (page: number) => void
  getHref?: never
  as?: never
}

export interface PaginationLook {
  currentPage: number
  totalPages: number
  className?: string | undefined
}

export interface PaginationLinksProps extends PaginationLook, PaginationLinks {}

export interface PaginationButtonsProps
  extends PaginationLook, PaginationButtons {}

export interface PaginationControlProps {
  page: number
  target: PaginationTarget
  className: string | undefined
  'aria-label': string
  'aria-current'?: 'page' | undefined
  children: ReactNode
}

export interface PaginationSlotProps {
  slot: PageSlot
  currentPage: number
  nearbyPages: number[]
  target: PaginationTarget
}

export interface StepContentProps {
  label: PaginationStepLabel
}

export interface PaginationStepProps {
  page: number
  totalPages: number
  label: PaginationStepLabel
  target: PaginationTarget
}
