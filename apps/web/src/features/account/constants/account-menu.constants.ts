import { ROUTES } from '@/shared/config'
import type { AccountLink } from '../types'

export const ACCOUNT_PAGE_LINKS: AccountLink[] = [
  { label: 'Edit profile', href: ROUTES.ACCOUNT_PROFILE, icon: 'user-cog' },
  { label: 'My orders', href: ROUTES.ACCOUNT_ORDERS, icon: 'layout-list' },
  { label: 'My address', href: ROUTES.ACCOUNT_ADDRESS, icon: 'map-pin' },
  { label: 'Favorites', href: ROUTES.FAVORITES, icon: 'heart' },
  { label: 'Change password', href: ROUTES.ACCOUNT_PASSWORD, icon: 'shield' },
  { label: 'Delete account', href: ROUTES.ACCOUNT_DELETE, icon: 'trash' },
]

export const ACCOUNT_LINKS: AccountLink[] = [
  { label: 'My account', href: ROUTES.ACCOUNT, icon: 'circle-user' },
  ...ACCOUNT_PAGE_LINKS,
]
