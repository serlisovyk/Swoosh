import { useEffect, useRef } from 'react'
import { releasePreviews } from '../utils'

export function usePreviewRelease(previewUrls: string[]) {
  const heldRef = useRef<string[]>([])

  useEffect(() => {
    const goneUrls = heldRef.current.filter((url) => !previewUrls.includes(url))

    releasePreviews(goneUrls)
    heldRef.current = previewUrls
  }, [previewUrls])

  useEffect(() => {
    function releaseAll() {
      releasePreviews(heldRef.current)
    }

    return releaseAll
  }, [])
}
