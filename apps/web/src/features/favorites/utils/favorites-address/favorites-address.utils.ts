import { ROUTES } from '@/shared/config'
import { LAST_POSSIBLE_PAGE } from '../../constants'

export function readPageNumber(value: string | null) {
  const page = Number(value)

  if (!Number.isInteger(page) || page < 1) return 1

  return Math.min(page, LAST_POSSIBLE_PAGE)
}

export function getFavoritesHref(page: number) {
  if (page === 1) return ROUTES.FAVORITES

  return `${ROUTES.FAVORITES}?page=${page}`
}
