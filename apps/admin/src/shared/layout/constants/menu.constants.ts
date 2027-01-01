import { ROUTES } from '@/shared/config'
import { UserRole } from '@/shared/graphql/generated'
import { STAFF_ROLES } from '@/shared/session'
import type { MenuGroup, MenuViewer } from '../types'

export const GUEST_VIEWER = 'GUEST'

const ADMIN_SECTION_VIEWERS: MenuViewer[] = [UserRole.ADMIN, GUEST_VIEWER]

export const MENU_GROUPS: MenuGroup[] = [
  { links: [{ label: 'Home', href: ROUTES.HOME, icon: 'house' }] },
  {
    title: 'Sales',
    links: [
      { label: 'Orders', href: ROUTES.ORDERS, icon: 'handbag' },
      {
        label: 'Customers',
        href: ROUTES.CUSTOMERS,
        icon: 'users',
        viewers: [UserRole.ADMIN],
      },
      {
        label: 'Subscribers',
        href: ROUTES.SUBSCRIBERS,
        icon: 'at-sign',
        viewers: [UserRole.ADMIN],
      },
      {
        label: 'Promo codes',
        href: ROUTES.PROMO_CODES,
        icon: 'ticket-percent',
        viewers: ADMIN_SECTION_VIEWERS,
      },
    ],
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
        viewers: ADMIN_SECTION_VIEWERS,
      },
      {
        label: 'Categories',
        href: ROUTES.CATEGORIES,
        icon: 'layers',
        viewers: ADMIN_SECTION_VIEWERS,
      },
    ],
  },
  {
    title: 'Content',
    links: [
      {
        label: 'Blog',
        href: ROUTES.BLOG,
        icon: 'newspaper',
        viewers: ADMIN_SECTION_VIEWERS,
      },
    ],
  },
  {
    title: 'Team',
    links: [
      {
        label: 'Staff',
        href: ROUTES.STAFF,
        icon: 'user-cog',
        viewers: [UserRole.ADMIN],
      },
      {
        label: 'Journal',
        href: ROUTES.JOURNAL,
        icon: 'layout-list',
        viewers: STAFF_ROLES,
      },
    ],
  },
  {
    title: 'Settings',
    links: [
      {
        label: 'Shop details',
        href: ROUTES.SHOP_DETAILS,
        icon: 'store',
        viewers: ADMIN_SECTION_VIEWERS,
      },
      {
        label: 'Page titles',
        href: ROUTES.PAGE_TITLES,
        icon: 'file-search',
        viewers: ADMIN_SECTION_VIEWERS,
      },
    ],
  },
]
