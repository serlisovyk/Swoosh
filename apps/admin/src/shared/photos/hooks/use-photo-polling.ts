import { useEffect, useEffectEvent } from 'react'
import { PhotoState } from '@/shared/graphql/generated'
import { POLL_ATTEMPTS_MAX, POLL_INTERVAL_MS } from '../constants'
import type { SavedPhoto } from '../types'

export function usePhotoPolling(
  photos: SavedPhoto[],
  refresh: () => Promise<unknown>,
) {
  const pendingIds = photos
    .filter(({ state }) => state === PhotoState.PENDING)
    .map(({ fileId }) => fileId)
    .join()

  const ask = useEffectEvent(() => void refresh().catch(() => {}))

  useEffect(() => {
    if (!pendingIds) return

    let attempts = 0

    const timer = setInterval(() => {
      attempts += 1

      if (attempts === POLL_ATTEMPTS_MAX) clearInterval(timer)

      ask()
    }, POLL_INTERVAL_MS)

    return () => clearInterval(timer)
  }, [pendingIds])
}
