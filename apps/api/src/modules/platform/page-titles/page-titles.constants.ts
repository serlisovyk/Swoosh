import { SITE_PAGE, type SitePage } from '@swoosh/shared'

export const PAGE_NAMES: Record<SitePage, string> = {
  [SITE_PAGE.HOME]: 'Home',
  [SITE_PAGE.CATALOG]: 'Catalog',
  [SITE_PAGE.BLOG]: 'Blog',
  [SITE_PAGE.ABOUT]: 'About',
  [SITE_PAGE.DELIVERY]: 'Delivery',
  [SITE_PAGE.CONTACTS]: 'Contacts',
  [SITE_PAGE.CUSTOM_ORDER]: 'Custom order',
  [SITE_PAGE.PRIVACY]: 'Privacy',
}
