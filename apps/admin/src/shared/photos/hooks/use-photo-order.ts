import { useState } from 'react'
import { flushSync } from 'react-dom'
import { MOVE_STEPS } from '@/shared/constants'
import type { MoveDirection } from '@/shared/types'
import { focusMoveButton } from '@/shared/utils'
import { focusMainPhoto, focusNeighbourPhoto, toRemoveButtonId } from '../utils'
import type { ShownPhoto } from '../types'
import type { usePhotos } from './use-photos'

export function usePhotoOrder({
  photos,
  move,
  remove,
  retry,
}: ReturnType<typeof usePhotos>) {
  const [announcement, setAnnouncement] = useState('')

  function moveTo({ key, alt }: ShownPhoto, index: number) {
    const name = alt.trim() || 'Photo'

    flushSync(() => {
      move(key, index)
      setAnnouncement(`${name}, ${index + 1} of ${photos.length}`)
    })
  }

  function handleMove(photo: ShownPhoto, direction: MoveDirection) {
    const index = photos.indexOf(photo) + MOVE_STEPS[direction]

    moveTo(photo, index)
    focusMoveButton({
      id: photo.key,
      direction,
      place: index + 1,
      count: photos.length,
    })
  }

  function handleMakeMain(photo: ShownPhoto) {
    moveTo(photo, 0)
    focusMainPhoto(photo.key)
  }

  function handleRetry(key: string) {
    flushSync(() => retry(key))
    document.getElementById(toRemoveButtonId(key))?.focus()
  }

  function handleRemove({ key }: ShownPhoto) {
    flushSync(() => remove(key))
    focusNeighbourPhoto(photos, key)
  }

  return {
    announcement,
    handleMove,
    handleMakeMain,
    handleRemove,
    handleRetry,
  }
}
