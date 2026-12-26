import { ROUTES } from '@/shared/config'
import type { AccountLink } from '../types'

export const ACCOUNT_PAGE_LINKS: AccountLink[] = [
  { label: 'Edit profile', href: ROUTES.ACCOUNT_PROFILE, icon: 'user-cog' },
]

export const ACCOUNT_LINKS: AccountLink[] = [
  { label: 'My account', href: ROUTES.ACCOUNT, icon: 'circle-user' },
  ...ACCOUNT_PAGE_LINKS,
]
