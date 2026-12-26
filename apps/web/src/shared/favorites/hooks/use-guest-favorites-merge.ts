import { useEffect, useRef } from 'react'
import { useSession } from '@/shared/session'
import { useAddGuestFavoritesMutation } from '../queries'

export function useGuestFavoritesMerge() {
  const { user } = useSession()
  const { addGuestFavorites } = useAddGuestFavoritesMutation()
  const mergedUserId = useRef<string>(undefined)

  const userId = user?.id

  useEffect(() => {
    if (mergedUserId.current === userId) return

    mergedUserId.current = userId

    if (userId) void addGuestFavorites()
  }, [userId, addGuestFavorites])
}
