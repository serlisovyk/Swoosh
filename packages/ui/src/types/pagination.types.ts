import type { PAGE_GAP } from '@ui/constants'
import type { LinkComponent } from './link.types'

export type PageGap = (typeof PAGE_GAP)[keyof typeof PAGE_GAP]

export type PageSlot = number | PageGap

export type PaginationStepLabel = 'Back' | 'Next'

export interface PaginationProps {
  currentPage: number
  totalPages: number
  getHref: (page: number) => string
  as?: LinkComponent
  className?: string | undefined
}

export interface PaginationSlotProps {
  slot: PageSlot
  currentPage: number
  nearbyPages: number[]
  getHref: (page: number) => string
  as: LinkComponent
}

export interface StepContentProps {
  label: PaginationStepLabel
}

export interface PaginationStepProps {
  page: number
  totalPages: number
  label: PaginationStepLabel
  getHref: (page: number) => string
  as: LinkComponent
}
