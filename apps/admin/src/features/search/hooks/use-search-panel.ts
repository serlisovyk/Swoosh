import { useId, useState } from 'react'
import { toSearchStatus } from '../utils'
import type { SearchPanelProps } from '../types'
import { useSearch } from './use-search'

export function useSearchPanel({ viewer }: SearchPanelProps) {
  const listId = useId()

  const [typedText, setTypedText] = useState('')

  const { text, groups, isTooShort, isSearching, errorMessage, retry } =
    useSearch(typedText, viewer)

  const results = groups.flatMap((group) => group.results)

  const foundCount = results.filter(({ isWholeList }) => !isWholeList).length
  const status = toSearchStatus({
    viewer,
    text,
    isTooShort,
    isSearching,
    hasFailed: Boolean(errorMessage),
    foundCount,
  })

  function type(nextText: string) {
    setTypedText(nextText)
  }

  return {
    listId,
    typedText,
    type,
    groups,
    hasResults: results.length > 0,
    status,
    isSearching,
    errorMessage,
    retry,
  }
}
