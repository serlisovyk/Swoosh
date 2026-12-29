import { ROUTES } from '@/shared/config'
import { UserRole } from '@/shared/graphql/generated'
import { STAFF_ROLES } from '@/shared/session'
import type { MenuGroup, MenuViewer } from '../types'

export const GUEST_VIEWER = 'GUEST'

const CATALOG_VIEWERS: MenuViewer[] = [UserRole.ADMIN, GUEST_VIEWER]

export const MENU_GROUPS: MenuGroup[] = [
  {
    title: 'Sales',
    links: [{ label: 'Orders', href: ROUTES.ORDERS, icon: 'handbag' }],
  },
  {
    title: 'Requests',
    links: [
      { label: 'Leads', href: ROUTES.LEADS, icon: 'mail' },
      { label: 'Reviews', href: ROUTES.REVIEWS, icon: 'star' },
    ],
  },
  {
    title: 'Catalog',
    links: [
      {
        label: 'Products',
        href: ROUTES.PRODUCTS,
        icon: 'package',
        viewers: CATALOG_VIEWERS,
      },
      {
        label: 'Categories',
        href: ROUTES.CATEGORIES,
        icon: 'layers',
        viewers: CATALOG_VIEWERS,
      },
    ],
  },
  {
    title: 'Team',
    links: [
      {
        label: 'Journal',
        href: ROUTES.JOURNAL,
        icon: 'layout-list',
        viewers: STAFF_ROLES,
      },
    ],
  },
]
