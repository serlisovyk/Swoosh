import { useListAddress } from '@/shared/list'
import { readLeadsAddress } from '../utils'
import { NO_LEAD_FILTERS } from '../constants'

export function useLeadsAddress() {
  const { searchParams, page, getHref, getPageHref, change } = useListAddress()

  const address = readLeadsAddress(searchParams)

  function search(text: string) {
    change({ search: text }, { isReplacing: true })
  }

  function clear() {
    change(NO_LEAD_FILTERS)
  }

  return { address, page, getHref, getPageHref, search, clear }
}
