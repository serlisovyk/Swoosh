import { ROUTES } from '@/shared/config'
import type { MenuGroup } from '../types'

export const MENU_GROUPS: MenuGroup[] = [
  {
    title: 'Sales',
    links: [{ label: 'Orders', href: ROUTES.ORDERS, icon: 'handbag' }],
  },
]
