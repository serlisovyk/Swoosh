import { useEffect, useState } from 'react'
import { PREVIEW_DELAY_MS } from '../constants'

export function useSettledText(text: string) {
  const [settledText, setSettledText] = useState(text)

  useEffect(() => {
    const timer = setTimeout(() => setSettledText(text), PREVIEW_DELAY_MS)

    return () => clearTimeout(timer)
  }, [text])

  return settledText
}
