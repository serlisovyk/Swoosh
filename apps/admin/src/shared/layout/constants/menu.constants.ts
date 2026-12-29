import { ROUTES } from '@/shared/config'
import type { MenuGroup } from '../types'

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
    title: 'Team',
    links: [
      {
        label: 'Journal',
        href: ROUTES.JOURNAL,
        icon: 'layout-list',
        isStaffOnly: true,
      },
    ],
  },
]
