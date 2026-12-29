import { readLastPage } from '@/shared/list'
import { useLeadsQuery } from '../queries'
import { toLeadsInput } from '../utils'
import { LEADS_PAGE_SIZE } from '../constants'
import type { LeadKind, LeadsAddress } from '../types'

export function useLeadsPage(
  kind: LeadKind,
  address: LeadsAddress,
  page: number,
) {
  const { leadsPage, isLoading, errorMessage, retry } = useLeadsQuery(
    kind,
    toLeadsInput(address, page),
  )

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
