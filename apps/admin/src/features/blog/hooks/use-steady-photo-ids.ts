import { useMemo } from 'react'
import { findTextPhotos } from '../utils'

export function useSteadyPhotoIds(text: string) {
  const joinedIds = findTextPhotos(text)
    .map(({ fileId }) => fileId)
    .join(' ')

  return useMemo(() => joinedIds.split(' '), [joinedIds])
}
