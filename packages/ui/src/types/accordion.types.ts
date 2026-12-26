import type { ReactNode } from 'react'

export type AccordionVariant = 'plain' | 'centered'

export interface AccordionItem {
  id: string
  title: string
  content: ReactNode
}

export interface AccordionProps {
  items: AccordionItem[]
  variant?: AccordionVariant
  className?: string | undefined
}
