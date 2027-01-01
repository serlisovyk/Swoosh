import type { ReactNode } from 'react'
import type { NavigationLink } from './navigation.types'

export interface FooterProps {
  contacts?: ReactNode
  newsletterForm?: ReactNode
}

export interface FooterLinksProps {
  links: NavigationLink[]
}
