import { readLastPage } from '@/shared/list'
import { useGuestPromoCodesQuery, usePromoCodesQuery } from '../queries'
import { PROMO_CODES_PAGE_SIZE } from '../constants'

export function usePromoCodesPage(page: number, isGuest: boolean) {
  const input = { page, pageSize: PROMO_CODES_PAGE_SIZE }

  const staffCodes = usePromoCodesQuery(input, !isGuest)
  const guestCodes = useGuestPromoCodesQuery(input, isGuest)

  const { promoCodesPage, isLoading, errorMessage, reload } = isGuest
    ? guestCodes
    : staffCodes

  const rows = promoCodesPage?.items ?? []
  const total = promoCodesPage?.total ?? 0

  const isAnswered = !isLoading && promoCodesPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, PROMO_CODES_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    reload,
  }
}
