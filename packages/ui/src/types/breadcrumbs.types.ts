import type { LinkComponent } from './link.types'

export interface BreadcrumbLink {
  label: string
  href: string
}

export interface BreadcrumbsProps {
  links: BreadcrumbLink[]
  current: string
  as?: LinkComponent
  className?: string | undefined
}
