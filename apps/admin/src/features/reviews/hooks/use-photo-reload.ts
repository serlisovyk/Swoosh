import { useState } from 'react'
import type { ReloadReviews } from '../types'

export function usePhotoReload(url: string, reload: ReloadReviews) {
  const [isReloaded, setIsReloaded] = useState(false)
  const [brokenUrl, setBrokenUrl] = useState<string>()

  const isBroken = url === brokenUrl

  function handleError() {
    if (isReloaded) {
      setBrokenUrl(url)

      return
    }

    setIsReloaded(true)
    void reload()
  }

  function forgetTry() {
    setIsReloaded(false)
  }

  return { isBroken, handleError, forgetTry }
}
