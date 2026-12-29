import { readLastPage } from '@/shared/list'
import { useGuestLeadsQuery, useLeadsQuery } from '../queries'
import { toGuestLeadsInput, toLeadsInput } from '../utils'
import { LEADS_PAGE_SIZE } from '../constants'
import type { LeadKind, LeadsAddress } from '../types'

export function useLeadsPage(
  kind: LeadKind,
  address: LeadsAddress,
  page: number,
  isGuest: boolean,
) {
  const staffLeads = useLeadsQuery(kind, toLeadsInput(address, page), !isGuest)
  const guestLeads = useGuestLeadsQuery(
    kind,
    toGuestLeadsInput(address, page),
    isGuest,
  )

  const { leadsPage, isLoading, errorMessage, retry } = isGuest
    ? guestLeads
    : staffLeads

  const rows = leadsPage?.items ?? []
  const total = leadsPage?.total ?? 0
  const statusCounts = leadsPage?.statusCounts

  const isAnswered = !isLoading && leadsPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, LEADS_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    rows,
    total,
    statusCounts,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  }
}
