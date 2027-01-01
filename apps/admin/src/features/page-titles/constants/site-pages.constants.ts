import { SitePage } from '@/shared/graphql/generated'
import type { SitePageDetails } from '../types'

export const HOME_PAGE_WORD = 'home'

export const SITE_PAGE_DETAILS: Record<SitePage, SitePageDetails> = {
  [SitePage.HOME]: { name: 'Home', path: '/' },
  [SitePage.CATALOG]: {
    name: 'Catalog',
    path: '/catalog',
    note: 'Only for the first page of the catalog. Sections, categories and search make their titles from their names.',
  },
  [SitePage.BLOG]: {
    name: 'Blog',
    path: '/blog',
    note: 'The topics and the next pages keep their own titles and take this description.',
  },
  [SitePage.ABOUT]: { name: 'About us', path: '/about' },
  [SitePage.DELIVERY]: { name: 'Delivery and payment', path: '/delivery' },
  [SitePage.CONTACTS]: { name: 'Contacts', path: '/contacts' },
  [SitePage.CUSTOM_ORDER]: { name: 'Custom order', path: '/custom-order' },
  [SitePage.PRIVACY]: { name: 'Privacy policy', path: '/privacy' },
}
