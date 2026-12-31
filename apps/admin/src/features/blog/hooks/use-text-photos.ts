import { useState } from 'react'
import { usePreviewRelease } from '@/shared/photos'
import { toPictureSources } from '../utils'
import type { AddedPhoto, ArticlePhotoDetails } from '../types'

export function useTextPhotos(saved: ArticlePhotoDetails[]) {
  const [added, setAdded] = useState<AddedPhoto[]>([])

  usePreviewRelease(added.map(({ previewUrl }) => previewUrl))

  const sources = toPictureSources(added, saved)

  return {
    sources,
    add: (photo: AddedPhoto) => setAdded((current) => [...current, photo]),
    isUnsaved: (fileId: string) =>
      !saved.some((photo) => photo.fileId === fileId),
  }
}
