import { useEffect, useEffectEvent, useState } from 'react'
import { readSearch } from '../utils'
import { SEARCH_DELAY_MS } from '../constants'

export function useSearchDraft(
  value: string,
  onSearch: (search: string) => void,
) {
  const [draft, setDraft] = useState({ text: value, seen: value, sent: value })

  const { text, seen, sent } = draft

  if (value !== seen) {
    const nextText = value === sent ? text : value

    setDraft({ text: nextText, seen: value, sent: value })
  }

  const send = useEffectEvent(() => {
    const search = readSearch(text)

    setDraft((current) => ({ ...current, sent: search }))
    onSearch(search)
  })

  useEffect(() => {
    if (readSearch(text) === value) return

    const timer = setTimeout(send, SEARCH_DELAY_MS)

    return () => clearTimeout(timer)
  }, [text, value])

  function type(nextText: string) {
    setDraft((current) => ({ ...current, text: nextText }))
  }

  return { text, type }
}
