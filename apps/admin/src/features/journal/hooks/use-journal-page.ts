import type { JournalInput } from '@/shared/graphql/generated'
import { readLastPage } from '@/shared/list'
import { useJournalQuery } from '../queries'
import { JOURNAL_PAGE_SIZE } from '../constants'

export function useJournalPage(input: JournalInput, page: number) {
  const { journalPage, isLoading, errorMessage, retry } = useJournalQuery(input)

  const rows = journalPage?.items ?? []
  const total = journalPage?.total ?? 0

  const isAnswered = !isLoading && journalPage !== undefined
  const isEmpty = isAnswered && total === 0

  const lastPage = readLastPage(total, JOURNAL_PAGE_SIZE)
  const isPastLastPage = isAnswered && page > lastPage

  return {
    rows,
    total,
    isLoading,
    isEmpty,
    lastPage,
    isPastLastPage,
    errorMessage,
    retry,
  }
}
