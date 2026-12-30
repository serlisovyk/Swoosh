import { PhotoState } from '@/shared/graphql/generated'
import { findPhotoProblem } from '../../validation'
import {
  PHOTO_STATUS,
  PROCESSING_STATUS,
  SENDING_STATUS,
  UNUSABLE_STATUS,
} from '../../constants'
import type { DraftPhoto, PhotoStatus, SavedPhoto } from '../../types'

function toStatus(
  { failure, fileId }: DraftPhoto,
  saved: SavedPhoto | undefined,
): PhotoStatus {
  if (failure) return PHOTO_STATUS.NOT_SENT

  if (!fileId) return PHOTO_STATUS.SENDING

  if (!saved) return PHOTO_STATUS.SENT

  if (saved.state === PhotoState.PENDING) return PHOTO_STATUS.PROCESSING

  if (saved.state === PhotoState.FAILED) return PHOTO_STATUS.UNUSABLE

  return PHOTO_STATUS.READY
}

export function toShownPhoto(draft: DraftPhoto, savedPhotos: SavedPhoto[]) {
  const saved = savedPhotos.find(({ fileId }) => fileId === draft.fileId)
  const status = toStatus(draft, saved)

  const picture = draft.previewUrl ?? saved?.sizes[0]?.url
  const url = status === PHOTO_STATUS.UNUSABLE ? undefined : picture
  const problem = draft.isChecked ? findPhotoProblem(draft) : undefined

  return { ...draft, status, url, problem }
}

export function toStatusText(status: PhotoStatus, name: string) {
  if (status === PHOTO_STATUS.SENDING) return SENDING_STATUS

  if (status === PHOTO_STATUS.SENT) return `Save to add it to ${name}`

  if (status === PHOTO_STATUS.PROCESSING) return PROCESSING_STATUS

  if (status === PHOTO_STATUS.UNUSABLE) return UNUSABLE_STATUS

  return
}
