import { useEffect, useState } from 'react'
import { SEARCH_DELAY_MS } from '@/shared/list'

export function useSettledText(text: string) {
  const [settledText, setSettledText] = useState(text)

  useEffect(() => {
    const timer = setTimeout(() => setSettledText(text), SEARCH_DELAY_MS)

    return () => clearTimeout(timer)
  }, [text])

  return settledText
}
