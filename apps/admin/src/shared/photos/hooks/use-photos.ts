import { flushSync } from 'react-dom'
import { findPhotoProblem } from '../validation'
import {
  hasWaitingPhoto,
  isFileGone,
  isSameList,
  toPhotoInput,
  toShownPhoto,
} from '../utils'
import { PHOTO_STATUS } from '../constants'
import type { PhotoSubject, SavedPhoto } from '../types'
import { usePhotoDrafts } from './use-photo-drafts'
import { usePhotoSending } from './use-photo-sending'
import { usePreviewRelease } from './use-preview-release'

export function usePhotos(
  saved: SavedPhoto[],
  latest: SavedPhoto[],
  subject: PhotoSubject,
) {
  const list = usePhotoDrafts(saved)
  const sending = usePhotoSending(list, subject)

  const previewUrls = list.drafts.flatMap(({ previewUrl }) => previewUrl ?? [])

  usePreviewRelease(previewUrls)

  const known = [...latest, ...saved]
  const photos = list.drafts.map((draft) => toShownPhoto(draft, known))
  const hasChanges = !isSameList(list.drafts, saved)
  const hasShowable = photos.some(
    ({ status }) => status !== PHOTO_STATUS.UNUSABLE,
  )

  function remove(key: string) {
    sending.clearRefusals()
    list.remove(key)
  }

  function check() {
    flushSync(list.checkAll)

    return !list.drafts.some(findPhotoProblem)
  }

  function takeRefusal(error: unknown) {
    const isShown = isFileGone(error) && hasWaitingPhoto(list.drafts, saved)

    if (isShown) flushSync(list.expire)

    return isShown
  }

  return {
    photos,
    subject,
    refusals: sending.refusals,
    hasChanges,
    hasShowable,
    add: sending.add,
    retry: sending.retry,
    remove,
    move: list.move,
    changeAlt: (key: string, alt: string) => list.update(key, { alt }),
    follow: list.follow,
    reset: list.reset,
    toChanges: () => (hasChanges ? { photos: toPhotoInput(list.drafts) } : {}),
    check,
    takeRefusal,
  }
}
