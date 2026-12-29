import { useListAddress } from '@/shared/list'
import { readReviewTab } from '../utils'

export function useReviewsAddress() {
  const { searchParams, page, getHref, getPageHref } = useListAddress()

  const tab = readReviewTab(searchParams)

  return { tab, page, getHref, getPageHref }
}
