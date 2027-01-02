import { clamp } from '@ui/utils/clamp'
import {
  MAX_PAGE_SLOTS,
  NEARBY_PAGES,
  PAGE_EDGE_RUN,
  PAGE_GAP,
} from '@ui/constants'
import type { PageSlot } from '@ui/types'

function getRange(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

export function getPageSlots(
  currentPage: number,
  totalPages: number,
): PageSlot[] {
  if (totalPages <= 1) {
    return []
  }

  if (totalPages <= MAX_PAGE_SLOTS) {
    return getRange(1, totalPages)
  }

  const page = Math.min(currentPage, totalPages)

  if (page < PAGE_EDGE_RUN) {
    return [...getRange(1, PAGE_EDGE_RUN), PAGE_GAP.END, totalPages]
  }

  if (page > totalPages - PAGE_EDGE_RUN + 1) {
    const lastRun = getRange(totalPages - PAGE_EDGE_RUN + 1, totalPages)

    return [1, PAGE_GAP.START, ...lastRun]
  }

  return [1, PAGE_GAP.START, page - 1, page, page + 1, PAGE_GAP.END, totalPages]
}

export function getNearbyPages(
  currentPage: number,
  totalPages: number,
): number[] {
  const highestStart = Math.max(totalPages - NEARBY_PAGES + 1, 1)
  const first = clamp(currentPage - 1, 1, highestStart)
  const last = Math.min(first + NEARBY_PAGES - 1, totalPages)

  return getRange(first, last)
}
