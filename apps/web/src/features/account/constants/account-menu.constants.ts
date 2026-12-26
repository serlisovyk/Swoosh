import { ROUTES } from '@/shared/config'
import type { AccountLink } from '../types'

export const ACCOUNT_PAGE_LINKS: AccountLink[] = []

export const ACCOUNT_LINKS: AccountLink[] = [
  { label: 'My account', href: ROUTES.ACCOUNT, icon: 'circle-user' },
  ...ACCOUNT_PAGE_LINKS,
]
