import { ROUTES } from '@/shared/config'

export function getFavoritesHref(page: number) {
  if (page === 1) return ROUTES.FAVORITES

  return `${ROUTES.FAVORITES}?page=${page}`
}
