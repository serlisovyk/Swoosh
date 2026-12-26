import { ROUTES } from '@/shared/config'

export function getAriaCurrent(
  pathname: string,
  category: string | null,
  href: string,
) {
  const [path = '', query] = href.split('?')
  const linkedCategory = new URLSearchParams(query).get('category')

  if (linkedCategory) {
    if (pathname !== path || category !== linkedCategory) return

    return 'page'
  }

  if (path === ROUTES.CATALOG && category) return

  if (pathname === path) return 'page'

  if (pathname.startsWith(`${path}/`)) return 'true'

  return
}
