import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { toSearchStatus } from '../utils'
import type { SearchPanelProps, SearchResult } from '../types'
import { useChosenResult } from './use-chosen-result'
import { useSearch } from './use-search'

export function useSearchPanel({ viewer, onClose }: SearchPanelProps) {
  const listId = useId()
  const navigate = useNavigate()

  const [typedText, setTypedText] = useState('')

  const { text, groups, isTooShort, isSearching, errorMessage, retry } =
    useSearch(typedText, viewer)

  const results = groups.flatMap((group) => group.results)

  const { chosen, choose, forget, handleKeyDown } = useChosenResult(
    listId,
    results,
    handleOpen,
  )

  const foundCount = results.filter(({ isWholeList }) => !isWholeList).length

  const status = toSearchStatus({
    viewer,
    text,
    isTooShort,
    isSearching,
    hasFailed: Boolean(errorMessage),
    foundCount,
  })

  function handleOpen({ href }: SearchResult) {
    onClose()
    void navigate(href)
  }

  function type(nextText: string) {
    setTypedText(nextText)
    forget()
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
    chosen,
    choose,
    handleKeyDown,
  }
}
