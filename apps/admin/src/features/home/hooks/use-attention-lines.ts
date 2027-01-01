import { useIsAdmin, useIsGuest } from '@/shared/session'
import { useAttentionQuery } from '../queries'
import { toCountedLines } from '../utils'

export function useAttentionLines() {
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()
  const { attention, isLoading, errorMessage, retry } = useAttentionQuery()

  const canSeeProducts = isAdmin || isGuest
  const lines = attention && toCountedLines(attention, canSeeProducts)

  const isFirstLoad = isLoading && attention === undefined
  const isClear = lines?.length === 0

  return { lines: lines ?? [], isFirstLoad, isClear, errorMessage, retry }
}
