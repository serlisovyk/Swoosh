import { useListAddress } from '@/shared/list'
import { useRole } from '@/shared/session'
import { readJournalAddress, toJournalInput, toSectionOptions } from '../utils'
import { NO_JOURNAL_FILTERS } from '../constants'

export function useJournalAddress() {
  const role = useRole()
  const { searchParams, page, getPageHref, change } = useListAddress()

  const sectionOptions = toSectionOptions(role)
  const address = readJournalAddress(searchParams, sectionOptions)
  const input = toJournalInput(address, sectionOptions, page)

  const hasFilters = Boolean(address.section || address.author)

  function clear() {
    change(NO_JOURNAL_FILTERS)
  }

  return {
    address,
    page,
    input,
    sectionOptions,
    hasFilters,
    getPageHref,
    change,
    clear,
  }
}
