import { ROUTES } from '@/shared/config'

export function getMenuCurrent(pathname: string, href: string) {
  if (pathname === href) return 'page'

  const isOrderPage = pathname.startsWith(`${ROUTES.ACCOUNT_ORDERS}/`)

  if (isOrderPage && href === ROUTES.ACCOUNT_ORDERS) return 'true'

  return
}
