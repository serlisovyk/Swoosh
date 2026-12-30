import { EXPIRED_FAILURE } from '../../constants'
import type { DraftPhoto, SavedPhoto } from '../../types'

export function toDraft({ fileId, alt }: SavedPhoto): DraftPhoto {
  return {
    key: fileId,
    fileId,
    alt,
    file: undefined,
    previewUrl: undefined,
    failure: undefined,
    isChecked: false,
  }
}

export function toPhotoInput(drafts: DraftPhoto[]) {
  return drafts.flatMap(({ fileId, alt }) =>
    fileId ? [{ fileId, alt: alt.trim() }] : [],
  )
}

export function isSameList(drafts: DraftPhoto[], saved: SavedPhoto[]) {
  const typed = drafts.map(({ key, fileId, alt }) => [
    fileId ?? key,
    alt.trim(),
  ])
  const read = saved.map(({ fileId, alt }) => [fileId, alt.trim()])

  return JSON.stringify(typed) === JSON.stringify(read)
}

export function movePhoto(drafts: DraftPhoto[], key: string, index: number) {
  const moved = drafts.find((draft) => draft.key === key)

  if (!moved) return drafts

  const others = drafts.filter((draft) => draft !== moved)

  return others.toSpliced(index, 0, moved)
}

export function followSaved(
  drafts: DraftPhoto[],
  previous: SavedPhoto[],
  next: SavedPhoto[],
) {
  if (!isSameList(drafts, previous)) return drafts

  return next.map((photo) => {
    const kept = drafts.find(({ fileId }) => fileId === photo.fileId)

    if (!kept) return toDraft(photo)

    return { ...kept, alt: photo.alt, isChecked: false }
  })
}

function isWaiting({ file, fileId }: DraftPhoto, saved: SavedPhoto[]) {
  if (!file || !fileId) return false

  return !saved.some((photo) => photo.fileId === fileId)
}

export function hasWaitingPhoto(drafts: DraftPhoto[], saved: SavedPhoto[]) {
  return drafts.some((draft) => isWaiting(draft, saved))
}

export function expirePhotos(drafts: DraftPhoto[], saved: SavedPhoto[]) {
  return drafts.map((draft) => {
    if (!isWaiting(draft, saved)) return draft

    return {
      ...draft,
      fileId: undefined,
      failure: EXPIRED_FAILURE,
      isChecked: true,
    }
  })
}
